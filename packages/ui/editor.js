/* global document */
(() => {
  'use strict';
  window.RelationsEditor = (host, t = (message, ...args) => message.replace(/（単数）$/, '').replace(/\{(\d+)\}/g, (_, index) => String(args[index]))) => {
    const $ = id => document.getElementById(id), dialog = $('config-editor'), form = $('edit-form');
    const edgeSearch = $('edit-edge-search');
    let edgeQuery = '';
    const names = { general: t("全体"), nodes: t("キャラクター"), groups: t("グループ"), edges: t("関係") };
    const entityNames = { nodes: t("キャラクター（単数）"), groups: t("グループ（単数）"), edges: t("関係（単数）") };
    const persists = host.capabilities?.persistEdits !== false;
    if (!persists) {
      $('edit-save').textContent = t("反映");
      $('editor-description').textContent = t("人物・所属・つながりを編集し、閉じてから設定を保存・ダウンロード");
    }
    let latest, base, kind = 'general', index = null, dirty = false, pending = false, groupOrder = [];
    const el = (tag, text, attrs = {}) => {
      const item = document.createElement(tag); if (text !== undefined) item.textContent = text;
      for (const [k, v] of Object.entries(attrs)) item.setAttribute(k, v); return item;
    };
    const stale = () => !latest?.config || latest.documentVersion !== base?.documentVersion;
    function notice(text, error = false) {
      $('edit-message').textContent = text; $('edit-message').classList.toggle('is-error', error);
    }
    function controls() {
      $('edit-save').disabled = !!pending || stale();
      $('edit-delete').hidden = kind === 'general' || index === null;
      $('edit-delete').disabled = !!pending || stale();
      $('edit-fields').disabled = !!pending;
      $('edit-reload').disabled = !!pending;
      $('edit-add').disabled = !!pending || !latest?.config;
      $('edit-close').disabled = !!pending;
      $('edit-state').textContent = pending ? (persists ? t("保存中…") : t("反映中…")) : stale() ? t("設定が変更されています") : dirty ? (persists ? t("未保存の入力あり") : t("未反映の入力あり")) : persists ? t("設定ファイルへ保存") : t("ページ内の設定へ反映");
    }
    function ask(text, action, label = t("破棄して続ける")) {
      const box = $('edit-confirm'); box.replaceChildren(el('p', text)); box.hidden = false;
      const accept = el('button', label, { type: 'button', class: 'primary' }), cancel = el('button', t("戻る"), { type: 'button' });
      accept.addEventListener('click', () => { box.hidden = true; action(); });
      cancel.addEventListener('click', () => { box.hidden = true; }); box.append(accept, cancel); accept.focus();
    }
    function navigate(action) {
      if (pending) return;
      if (dirty) ask(t("未保存の入力を破棄して続けますか？"), action); else action();
    }
    function field(name, label, value = '', options = {}) {
      const wrapper = el('label', undefined, { class: 'edit-field' }); wrapper.append(el('span', label));
      let input;
      if (options.choices) {
        input = el('select');
        for (const [id, name] of options.choices) input.append(el('option', name, { value: id }));
      } else if (options.multiline) input = el('textarea', undefined, { rows: '4' });
      else input = el('input', undefined, { type: options.number ? 'number' : 'text' });
      input.id = 'field-' + name; input.name = name; input.value = value ?? '';
      if (options.required) input.required = true;
      if (options.max) input.maxLength = options.max;
      if (options.placeholder) input.placeholder = options.placeholder;
      if (options.number) { input.min = '-20000'; input.max = '20000'; input.step = 'any'; }
      wrapper.append(input); $('edit-fields').append(wrapper); return input;
    }
    function id(prefix, list) { let n = 1; while (list.some(v => v.id === `${prefix}-${n}`)) n++; return `${prefix}-${n}`; }
    function defaults() {
      const data = base.config;
      if (kind === 'nodes') return { id: id('character', data.nodes), label: '', groups: [] };
      if (kind === 'groups') return { id: id('group', data.groups || []), label: '' };
      if (kind === 'edges') return { from: data.nodes[0]?.id || '', to: data.nodes[1]?.id || data.nodes[0]?.id || '' };
      return {};
    }
    function renderList() {
      const box = $('edit-list'); box.replaceChildren(); $('edit-add').hidden = kind === 'general';
      $('edit-add').textContent = t("{0}を追加", entityNames[kind] || names[kind]);
      const isEdges = kind === 'edges', query = isEdges ? edgeQuery : '';
      $('edit-edge-filter').hidden = !isEdges;
      $('edit-filter-selection').hidden = true;
      if (kind === 'general') { box.append(el('p', t("図のタイトルや説明、初期配置を編集できます。"), { class: 'edit-note' })); return; }
      const list = base.config[kind] || [];
      const displayed = base.graph?.[kind];
      const labels = isEdges ? new Map((base.graph?.nodes || base.config.nodes).map(node => [node.id, node.label])) : null;
      let selectionVisible = false;
      list.forEach((value, i) => {
        const from = labels?.get(value.from), to = labels?.get(value.to);
        if (query && !from?.toLowerCase().includes(query) && !to?.toLowerCase().includes(query)) return;
        if (i === index) selectionVisible = true;
        const label = displayed?.[i]?.label ?? value.label;
        const button = el('button', label || (isEdges ? entityNames.edges : value.id), { type: 'button', class: 'edit-item', 'aria-current': String(index === i) });
        button.append(el('small', isEdges ? (from || value.from) + ' → ' + (to || value.to) : value.id));
        button.addEventListener('click', () => navigate(() => load(kind, i))); box.append(button);
      });
      if (isEdges) {
        const status = $('edit-edge-search-status');
        const text = query && !box.childElementCount ? t("該当する関係がありません。") : '';
        if (status.textContent !== text) status.textContent = text;
        $('edit-filter-selection').hidden = !query || index === null || selectionVisible;
      }
      if (!list.length && !query) box.append(el('p', t("まだ登録されていません。追加ボタンから作成できます。"), { class: 'edit-note' }));
    }
    function render() {
      const data = base.config, value = kind === 'general' ? data : index === null ? defaults() : data[kind][index];
      const variables = Object.hasOwn(data, 'variables'), escapeLength = variables ? 1 : 0;
      $('edit-fields').replaceChildren(); $('edit-confirm').hidden = true;
      $('edit-heading').textContent = kind === 'general' ? t("図の設定") : (index === null ? t("{0}を追加", entityNames[kind]) : t("{0}を編集", entityNames[kind]));
      for (const button of $('edit-tabs').children) button.setAttribute('aria-pressed', String(button.dataset.kind === kind));
      renderList();
      if (kind === 'general') {
        field('title', t("タイトル"), value.title, { max: 200 + escapeLength });
        field('description', t("説明"), value.description, { multiline: true, max: 4000 + escapeLength });
        field('layout', t("初期配置"), value.layout || 'auto', { choices: [['auto', t("自動")], ['circle', t("円形")]] });
      } else {
        if (kind !== 'edges') field('id', 'ID', value.id, { required: true, max: 100 });
        if (kind === 'edges') {
          const choices = (base.graph?.nodes || data.nodes).map(n => [n.id, `${n.label} (${n.id})`]);
          field('from', t("始点"), value.from, { required: true, choices });
          field('to', t("終点"), value.to, { required: true, choices });
        }
        field('label', kind === 'edges' ? t("関係名") : t("名前"), value.label, { required: kind !== 'edges', max: 200 + escapeLength });
        if (kind === 'nodes') {
          groupOrder = [...(value.groups || (value.group !== undefined ? [value.group] : []))];
          const memberships = el('div', undefined, { class: 'edit-memberships' }); memberships.append(el('span', t("所属グループ（複数選択）")));
          for (const group of base.graph?.groups || data.groups || []) {
            const label = el('label', undefined, { class: 'membership-option' }), check = el('input', undefined, { type: 'checkbox', name: 'groups', value: group.id });
            check.checked = groupOrder.includes(group.id);
            check.addEventListener('change', () => { groupOrder = groupOrder.filter(id => id !== group.id); if (check.checked) groupOrder.push(group.id); });
            label.append(check, document.createTextNode(group.label)); memberships.append(label);
          }
          if (!(data.groups || []).length) memberships.append(el('small', t("「グループ」タブから先にグループを追加してください。")));
          $('edit-fields').append(memberships);
        }
        if (kind !== 'groups') field('description', t("説明"), value.description, { multiline: true, max: 4000 + escapeLength });
        field('color', t("色（省略すると自動）"), value.color, { placeholder: '#55b8ad', max: variables ? undefined : 7 });
        if (kind === 'nodes') {
          const note = el('p', t("色を省略すると先頭の所属グループの色を使います。所属の順番は選び直すと変えられます。"), { class: 'edit-note' }); $('edit-fields').append(note);
          field('x', t("固定位置 X（任意）"), value.x, { number: true }); field('y', t("固定位置 Y（任意）"), value.y, { number: true });
        }
        if (kind === 'edges') {
          field('arrow', t("矢印"), value.arrow || 'forward', { choices: [['forward', t("始点 → 終点")], ['both', t("双方向 ↔")], ['none', t("矢印なし")]] });
          field('style', t("線の種類"), value.style || 'solid', { choices: [['solid', t("実線")], ['dashed', t("破線")], ['dotted', t("点線")]] });
          field('shape', t("線の形"), value.shape || 'auto', { choices: [['auto', t("自動／セットに合わせる")], ['straight', t("直線")], ['curved', t("曲線")]] });
          field('setId', t("並行線のセットID（任意）"), value.setId, { max: 100, placeholder: t("例: hero-friend") });
          $('edit-fields').append(el('p', t("同じセットは同じ2人を結ぶ関係に指定します。線の形を指定すると、同じセットの形も一緒に変更します。"), { class: 'edit-note' }));
        }
      }
      controls();
    }
    function load(nextKind, nextIndex) {
      if (!latest?.config) { notice(t("設定にエラーがあります。設定ファイルで修正してください。"), true); return; }
      base = latest; kind = nextKind;
      const list = base.config[kind] || [];
      index = kind === 'general' ? null : nextIndex !== undefined ? nextIndex : list.length ? 0 : null;
      if (index !== null && !list[index]) index = list.length ? 0 : null;
      dirty = false; notice(persists ? t("変更は「保存して反映」で設定ファイルに保存されます。") : t("「反映」で図を更新します。編集画面を閉じて「保存」または「設定をダウンロード」を使ってください。")); render();
    }
    function open(nextKind = 'general', identifier) {
      if (!latest?.config) return;
      const action = () => {
        let nextIndex = identifier;
        if (typeof identifier === 'string') nextIndex = latest.config[nextKind]?.findIndex(n => n.id === identifier);
        load(nextKind, nextIndex); if (!dialog.open) dialog.showModal();
      };
      if (dialog.open) navigate(action); else action();
    }
    function collect() {
      const value = {}, get = name => form.elements.namedItem(name)?.value ?? '';
      const string = (name, required = false) => { const text = get(name); if (text || required) value[name] = text; };
      if (kind === 'general') { string('title'); string('description'); value.layout = get('layout'); return value; }
      if (kind !== 'edges') string('id', true);
      if (kind === 'edges') { string('from', true); string('to', true); }
      string('label', kind !== 'edges'); if (kind !== 'groups') string('description'); string('color');
      if (kind === 'nodes') {
        value.groups = [...groupOrder];
        for (const axis of ['x', 'y']) if (get(axis) !== '') value[axis] = Number(get(axis));
      }
      if (kind === 'edges') { value.arrow = get('arrow'); value.style = get('style'); if (get('shape') !== 'auto') value.shape = get('shape'); string('setId'); }
      return value;
    }
    async function submit(action) {
      if (pending || stale()) return;
      if (action !== 'delete' && !form.reportValidity()) return;
      const operation = { kind, action, index };
      if (action !== 'delete') operation.value = collect();
      pending = true; $('edit-confirm').hidden = true; notice(persists ? t("保存しています…") : t("反映しています…")); controls();
      try {
        const result = await host.editConfig(operation, base.documentVersion);
        pending = false;
        if (result.ok) {
          // A newer host update can arrive while the save promise is settling.
          if (!latest || latest.documentVersion <= result.documentVersion) latest = { config: result.config, graph: result.graph ?? latest?.graph, documentVersion: result.documentVersion };
          if (latest.config) {
            load(kind, result.index === null ? undefined : result.index);
            notice(persists ? t("保存しました。相関図に反映されています。") : t("相関図に反映しました。ファイルを残すには利用可能な「保存」または「設定をダウンロード」を使ってください。"));
          } else { notice(t("保存後に設定が変更されています。入力を確認し、設定ファイルのエラーを修正してください。"), true); controls(); }
        } else { notice(result.message || t("保存できませんでした。"), true); controls(); }
      } catch (error) {
        pending = false; notice(String(error.message || error), true); controls();
      }
    }
    function updateEdgeSearch() {
      const query = edgeSearch.value.trim().toLowerCase();
      if (query === edgeQuery) return;
      edgeQuery = query;
      renderList();
      $('edit-list').scrollTop = 0;
    }
    edgeSearch.addEventListener('input', event => {
      if (!event.isComposing) updateEdgeSearch();
    });
    edgeSearch.addEventListener('compositionend', updateEdgeSearch);
    form.addEventListener('submit', event => { event.preventDefault(); submit(kind === 'general' || index !== null ? 'save' : 'add'); });
    form.addEventListener('input', () => { dirty = true; controls(); });
    form.addEventListener('change', () => { dirty = true; controls(); });
    $('edit-delete').addEventListener('click', () => {
      let suffix = '';
      if (kind === 'nodes') {
        const node = base.config.nodes[index], count = base.config.edges.filter(e => e.from === node.id || e.to === node.id).length;
        suffix = t(" 接続している関係{0}件も削除します。", count);
      } else if (kind === 'groups') suffix = t(" キャラクターは残し、このグループへの所属だけを解除します。");
      ask(t("{0}を削除しますか？{1}", entityNames[kind], suffix), () => submit('delete'), t("削除する"));
    });
    for (const [key, name] of Object.entries(names)) {
      const button = el('button', name, { type: 'button', 'data-kind': key, 'aria-pressed': 'false' });
      button.addEventListener('click', () => navigate(() => load(key))); $('edit-tabs').append(button);
    }
    $('edit-add').addEventListener('click', () => navigate(() => load(kind, null)));
    $('edit-reload').addEventListener('click', () => navigate(() => load(kind, index)));
    $('edit-close').addEventListener('click', () => navigate(() => dialog.close()));
    dialog.addEventListener('cancel', event => { event.preventDefault(); navigate(() => dialog.close()); });
    $('edit-config').addEventListener('click', () => open());
    host.onConfig(message => {
      if (message.reset) {
        edgeQuery = '';
        edgeSearch.value = '';
      }
      const graph = message.graph ?? (latest?.documentVersion === message.documentVersion ? latest?.graph : undefined);
      latest = { config: message.config, graph, documentVersion: message.documentVersion };
      $('edit-config').disabled = !latest.config;
      if (dialog.open && !pending) {
        if (message.reset && latest.config) load(kind);
        else if (dirty) { if (stale()) notice(t("設定が別の場所で変更されました。入力を確認し、「再読込」してから編集してください。"), true); controls(); }
        else if (latest.config) load(kind, index);
        else { notice(t("設定にエラーがあります。設定ファイルで修正してください。"), true); controls(); }
      }
    });
    return { open, hasPendingChanges: () => dialog.open && (dirty || pending) };
  };
})();
