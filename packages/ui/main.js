/* global RelationsGraph */
(() => {
  'use strict';
  function localizeMarkup(document, locale, t) {
    document.documentElement.lang = locale;
    const text = document.createTreeWalker(document.body, 4);
    while (text.nextNode()) {
      const node = text.currentNode, message = node.nodeValue.trim();
      if (message) node.nodeValue = node.nodeValue.replace(message, () => t(message));
    }
    for (const name of ['title', 'aria-label', 'placeholder']) {
      for (const element of document.querySelectorAll('[' + name + ']')) {
        element.setAttribute(name, t(element.getAttribute(name)));
      }
    }
  }
  window.RelationsUi = (host, { onExportResult = () => {}, locale, t = (message, ...args) => message.replace(/\{(\d+)\}/g, (_, index) => String(args[index])) } = {}) => {
    const G = RelationsGraph, NS = 'http://www.w3.org/2000/svg';
    if (locale) localizeMarkup(document, locale, t);
    const $ = id => document.getElementById(id);
    // Omitted capabilities retain the existing full-featured host contract.
    const capabilities = { edit: true, viewStorage: true, openSource: true, exportSvg: true, ...host.capabilities };
    const editor = capabilities.edit ? window.RelationsEditor(host, t) : null;
    for (const [enabled, ids] of [
      [capabilities.edit, ['edit-config', 'config-editor']],
      [capabilities.viewStorage, ['save-view', 'reload-view', 'open-view', 'storage-file', 'storage-status', 'storage-error']],
      [capabilities.openSource, ['open-source']], [capabilities.exportSvg, ['export']]
    ]) if (!enabled) for (const id of ids) { $(id).hidden = true; if ('disabled' in $(id)) $(id).disabled = true; }
    if (!capabilities.edit) $('empty').textContent = t("人物・項目がありません。別の設定ファイルを読み込んでください。");
    const svg = $('canvas'), viewport = $('viewport');
    let state = { version: 1 }, graph, positioned = [], paths = [], selected = null, drag = null;
    let camera = { x: 0, y: 0, scale: 1 }, hasCamera = false, pendingFrame = false;
    let nodeEls = new Map(), edgeEls = new Map(), edgeLabelEls = new Map();
    let bendTargets = new Map(), edgeRoutes = new Map();
    let statusText = '', issueMessages = [], lastSize, initializingView = false, deferredView = false;
    const svgEl = (name, attrs = {}, text) => {
      const e = document.createElementNS(NS, name);
      for (const [key, value] of Object.entries(attrs)) e.setAttribute(key, String(value));
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const el = (tag, className, text) => {
      const e = document.createElement(tag); if (className) e.className = className;
      if (text !== undefined) e.textContent = text; return e;
    };
    function save(initialize = false, record = true) {
      const rect = svg.getBoundingClientRect();
      state.camera = { ...camera };
      if (rect.width > 0 && rect.height > 0) Object.assign(state.camera, { width: rect.width, height: rect.height });
      // Persist the complete rendered arrangement. Saving only dragged nodes
      // reruns auto-layout around those pins on reload and moves other nodes.
      // Keep live drag overrides separate so config edits retain their layout
      // behavior; every snapshot uses the original config-coordinate signature.
      const positions = Object.create(null), originals = new Map((graph?.nodes || []).map(node => [node.id, node]));
      for (const node of positioned) {
        const original = originals.get(node.id);
        if (original) positions[node.id] = { x: node.x, y: node.y, source: G.signature(original) };
      }
      const snapshot = { ...state, positions };
      if (capabilities.viewStorage) return host.updateView(snapshot);
      if (capabilities.viewCapture) return host.updateView(snapshot, { initialize, record });
    }
    function applyUi() {
      state.ui ||= { details: false, focus: false };
      document.body.classList.toggle('focus-mode', !!state.ui.focus);
      $('exit-focus').hidden = !state.ui.focus;
      $('details').hidden = !state.ui.details || !!state.ui.focus;
      $('toggle-details').setAttribute('aria-expanded', String(!!state.ui.details));
    }
    function setUi(key, value) {
      state.ui ||= {}; state.ui[key] = value; applyUi();
      const rect = svg.getBoundingClientRect();
      if (hasCamera && lastSize) { camera.x += (rect.width - lastSize.width) / 2; camera.y += (rect.height - lastSize.height) / 2; transform(); }
      lastSize = { width: rect.width, height: rect.height }; save();
    }
    function restoreCamera() {
      if (!state.camera) { hasCamera = false; if (graph) requestAnimationFrame(() => { if (!hasCamera) fit(false); }); return; }
      const rect = svg.getBoundingClientRect(), c = state.camera;
      camera = { x: c.x + (c.width ? (rect.width - c.width) / 2 : 0), y: c.y + (c.height ? (rect.height - c.height) / 2 : 0), scale: c.scale };
      hasCamera = true; lastSize = { width: rect.width, height: rect.height }; transform();
    }
    function transform() {
      viewport.setAttribute('transform', `translate(${camera.x} ${camera.y}) scale(${camera.scale})`);
      $('zoom').textContent = `${Math.round(camera.scale * 100)}%`;
    }
    function fit(persist = true) {
      if (!graph) return;
      if (drag?.type === 'bend') cancelDrag();
      const rect = svg.getBoundingClientRect(), box = G.bounds(positioned, paths);
      const scale = Math.max(0.01, Math.min(1.35, (rect.width - 90) / (box.width + 50), (rect.height - 85) / (box.height + 50)));
      camera = { x: rect.width / 2 - (box.x + box.width / 2) * scale, y: rect.height / 2 - (box.y + box.height / 2) * scale, scale };
      hasCamera = true; lastSize = { width: rect.width, height: rect.height }; transform();
      if (persist) save(); else if (capabilities.viewCapture) save(true);
    }
    function zoom(factor, center) {
      if (drag?.type === 'bend') cancelDrag();
      const rect = svg.getBoundingClientRect(); const point = center || { x: rect.width / 2, y: rect.height / 2 };
      const next = Math.max(0.01, Math.min(4, camera.scale * factor));
      const ratio = next / camera.scale;
      camera = { x: point.x - (point.x - camera.x) * ratio, y: point.y - (point.y - camera.y) * ratio, scale: next };
      hasCamera = true; transform(); save();
    }
    function localPoint(event) {
      const rect = svg.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }
    const worldPoint = p => ({ x: (p.x - camera.x) / camera.scale, y: (p.y - camera.y) / camera.scale });
    function groupsFor(node) { return (node.groups || (node.group ? [node.group] : [])).map(id => graph.groups.find(g => g.id === id)).filter(Boolean); }
    function defaultLine() { return getComputedStyle(document.body).getPropertyValue('--line').trim() || '#98a5ba'; }
    function paintEdges() {
      const layer = $('edges'), labels = $('edge-labels'), defs = $('defs');
      layer.replaceChildren(); labels.replaceChildren(); defs.replaceChildren(); edgeEls = new Map(); edgeLabelEls = new Map();
      paths = G.routes(positioned, graph.edges, state.edgeBends, bendTargets);
      edgeRoutes = new Map(paths.map(route => [route.edge.index, route]));
      for (const route of paths) {
        const edge = route.edge, color = edge.color || defaultLine();
        const marker = svgEl('marker', { id: `arrow-${edge.index}`, markerWidth: 9, markerHeight: 9, refX: 8, refY: 4.5, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse', viewBox: '0 0 9 9' });
        marker.append(svgEl('path', { d: 'M 0 0 L 9 4.5 L 0 9 z', fill: color })); defs.append(marker);
        const from = graph.nodes.find(n => n.id === edge.from), to = graph.nodes.find(n => n.id === edge.to);
        const relationship = `${from.label} ${edge.arrow === 'both' ? '↔' : edge.arrow === 'none' ? '―' : '→'} ${to.label}: ${edge.label || t("関係")}`;
        const group = svgEl('g', { class: route.bend ? 'edge bendable' : 'edge', 'data-edge': edge.index, tabindex: '0', role: 'button', 'aria-label': relationship });
        group.append(svgEl('title', {}, `${relationship}${edge.description ? '\n' + edge.description : ''}`));
        const line = svgEl('path', { class: 'edge-line', d: route.d, stroke: color, 'stroke-linejoin': 'round' });
        if (edge.arrow !== 'none') line.setAttribute('marker-end', `url(#arrow-${edge.index})`);
        if (edge.arrow === 'both') line.setAttribute('marker-start', `url(#arrow-${edge.index})`);
        if (edge.style !== 'solid') line.setAttribute('stroke-dasharray', edge.style === 'dashed' ? '7 5' : '2 5');
        if (edge.style === 'dotted') line.setAttribute('stroke-linecap', 'round');
        group.append(line, svgEl('path', { class: 'edge-hit', d: route.d }));
        if (route.bend) group.addEventListener('pointerdown', event => beginBendDrag(event, route));
        const activate = event => { if (!drag?.moved) { event.stopPropagation(); select({ kind: 'edge', index: edge.index }); } };
        if (edge.label) {
          // A separate layer keeps every label above every stroke and arrow.
          // The edge remains the single keyboard / accessibility control.
          const labelGroup = svgEl('g', { class: 'edge-label-group', 'data-edge': edge.index, 'aria-hidden': 'true' });
          labelGroup.append(svgEl('title', {}, `${relationship}${edge.description ? '\n' + edge.description : ''}`));
          const lines = G.wrap(edge.label, 16, 2);
          const width = Math.min(190, Math.max(35, Math.max(...lines.map(s => Array.from(s).reduce((w, c) => w + (c.codePointAt(0) < 128 ? 6.6 : 11), 0))) + 18));
          const height = lines.length * 16 + 8;
          labelGroup.append(svgEl('rect', { class: 'edge-label-bg', x: route.label.x - width / 2, y: route.label.y - height / 2, width, height, rx: 4 }));
          lines.forEach((text, i) => labelGroup.append(svgEl('text', { class: 'edge-label', x: route.label.x, y: route.label.y - (lines.length - 1) * 8 + i * 16 + 4, 'text-anchor': 'middle' }, text)));
          labelGroup.addEventListener('click', activate);
          labels.append(labelGroup); edgeLabelEls.set(edge.index, labelGroup);
        }
        group.addEventListener('click', event => {
          // Pointer capture handles the click on pointerup for bendable edges.
          if (!route.bend || event.detail === 0) activate(event);
        });
        group.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select({ kind: 'edge', index: edge.index }); } });
        layer.append(group); edgeEls.set(edge.index, group);
      }
    }
    function paintNodes() {
      $('nodes').replaceChildren(); nodeEls = new Map();
      for (const node of positioned) {
        const groups = groupsFor(node), groupLabel = groups.map(g => g.label).join(' / ');
        const item = svgEl('g', { class: 'node', transform: `translate(${node.x} ${node.y})`, tabindex: '0', role: 'button', 'aria-label': `${node.label}${groupLabel ? '、' + groupLabel : ''}` });
        item.append(svgEl('title', {}, `${node.label}\n${groupLabel}\n${node.description}`));
        item.append(svgEl('rect', { class: 'selection', x: -G.WIDTH / 2 - 5, y: -G.HEIGHT / 2 - 5, width: G.WIDTH + 10, height: G.HEIGHT + 10, rx: 14 }));
        item.append(svgEl('rect', { class: 'card', x: -G.WIDTH / 2, y: -G.HEIGHT / 2, width: G.WIDTH, height: G.HEIGHT, rx: 10, stroke: node.color }));
        const bars = groups.length ? groups.map(g => g.color) : [node.color];
        bars.forEach((color, i) => item.append(svgEl('rect', { x: -G.WIDTH / 2 + 12, y: -G.HEIGHT / 2 + 17 + (G.HEIGHT - 34) * i / bars.length, width: 3, height: (G.HEIGHT - 34) / bars.length, rx: 1, fill: color })));
        const lines = G.wrap(node.label, 9, 2);
        lines.forEach((text, i) => item.append(svgEl('text', { class: 'name', x: 6, y: lines.length === 1 ? -3 : -12 + 19 * i, 'text-anchor': 'middle' }, text)));
        item.append(svgEl('text', { class: 'group-name', x: 6, y: 26, 'text-anchor': 'middle' }, G.wrap(groupLabel || node.id, 14, 1)[0]));
        item.addEventListener('pointerdown', event => beginNodeDrag(event, node));
        item.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select({ kind: 'node', id: node.id }); }
        });
        $('nodes').append(item); nodeEls.set(node.id, item);
      }
    }
    function render() {
      if (!graph) return;
      paintEdges(); paintNodes(); highlight(); transform();
    }
    function badge(label, color) {
      const b = el('span', 'badge'), dot = el('span', 'dot'); dot.style.backgroundColor = color;
      b.append(dot, document.createTextNode(label)); return b;
    }
    function describeSelection() {
      const box = $('detail-content'); box.replaceChildren();
      if (!graph) { box.append(el('p', 'detail-note', t("設定ファイルを読み込んでいます。"))); return; }
      if (!selected) {
        box.append(el('h2', 'detail-heading', t("つながりを読む")), el('p', 'detail-note', t("人物や関係線を選ぶと、ここに詳しい情報を表示します。")));
        const help = el('div', 'detail-help');
        for (const text of [graph.description, t("人物をドラッグして、見やすい位置へ。"), t("空白をドラッグして、図全体を移動。"), capabilities.viewStorage ? t("配置・倍率などは、設定の隣の .view.json に自動保存します。2つのファイルを一緒に共有できます。") : capabilities.viewCapture ? t("配置・倍率・表示状態は「表示データをダウンロード」または明示的な保存で .view.json に持ち出せます。設定本体と一緒に保管してください。") : t("配置・倍率の変更はこの画面だけに反映され、保存されません。")].filter(Boolean)) help.append(el('p', '', text));
        box.append(help); return;
      }
      if (selected.kind === 'node') {
        const node = graph.nodes.find(n => n.id === selected.id);
        if (!node) { selected = null; describeSelection(); return; }
        const groups = groupsFor(node), groupLabel = groups.map(g => g.label).join(' / ');
        for (const group of groups) box.append(badge(group.label, group.color));
        box.append(el('h2', 'detail-heading', node.label), el('p', 'detail-note', node.description || t("説明はまだありません。")), el('div', 'detail-id', `ID: ${node.id}`));
        if (editor) { const editButton = el('button', 'detail-edit', t("このキャラクターを編集")); editButton.addEventListener('click', () => editor.open('nodes', node.id)); box.append(editButton); }
        const related = graph.edges.filter(e => e.from === node.id || e.to === node.id);
        box.append(el('div', 'detail-section', t("つながり · {0}", related.length)));
        for (const edge of related) {
          const other = graph.nodes.find(n => n.id === (edge.from === node.id ? edge.to : edge.from));
          const direction = edge.arrow === 'both' ? '↔' : edge.arrow === 'none' ? '―' : edge.from === node.id ? '→' : '←';
          const button = el('button', 'relation-item', `${direction} ${other.label}`);
          button.append(el('small', '', edge.label || t("関係"))); button.addEventListener('click', () => select({ kind: 'edge', index: edge.index })); box.append(button);
        }
      } else {
        const edge = graph.edges.find(e => e.index === selected.index);
        if (!edge) { selected = null; describeSelection(); return; }
        box.append(el('h2', 'detail-heading', edge.label || t("関係")));
        const direction = edge.arrow === 'both' ? '↔' : edge.arrow === 'none' ? '―' : '→';
        for (const [i, id] of [edge.from, edge.to].entries()) {
          if (i) box.append(el('p', 'detail-note', direction));
          const node = graph.nodes.find(n => n.id === id), button = el('button', 'relation-item', node.label);
          button.addEventListener('click', () => select({ kind: 'node', id })); box.append(button);
        }
        box.append(el('p', 'detail-note', edge.description || t("この関係の説明はまだありません。")));
        if (editor) { const editButton = el('button', 'detail-edit', t("この関係を編集")); editButton.addEventListener('click', () => editor.open('edges', edge.index)); box.append(editButton); }
        box.append(el('div', 'detail-id', t("線の形: {0}", { auto: t("自動"), straight: t("直線"), curved: t("曲線") }[edge.shape || 'auto'])));
        if (edge.setId) box.append(el('div', 'detail-id', t("セットID: {0}", edge.setId)));
        const target = bendTargets.get(edge.index);
        if (target && Object.hasOwn(state.edgeBends || {}, target.key)) {
          const reset = el('button', 'detail-edit', t("湾曲を自動に戻す"));
          reset.id = 'reset-edge-bend';
          reset.disabled = issueMessages.length > 0;
          reset.addEventListener('click', () => {
            const bends = { ...state.edgeBends };
            delete bends[target.key];
            applyBends(bends);
            edgeEls.get(edge.index)?.focus();
          });
          box.append(reset);
        }
      }
    }
    function select(selection) { selected = selection; if (selection && !state.ui?.focus && !state.ui?.details) setUi('details', true); describeSelection(); highlight(); }
    function highlight() {
      if (!graph) return;
      const query = $('search').value.trim().toLocaleLowerCase();
      let focus = null, relevant = null;
      const matches = graph.nodes.filter(n => `${n.label} ${n.id} ${n.description} ${groupsFor(n).map(g => g.label + ' ' + g.id).join(' ')}`.toLocaleLowerCase().includes(query));
      if (query) focus = new Set(matches.map(n => n.id));
      else if (selected?.kind === 'node') focus = new Set([selected.id]);
      else if (selected?.kind === 'edge') {
        const edge = graph.edges.find(e => e.index === selected.index);
        if (edge) { focus = new Set([edge.from, edge.to]); relevant = new Set([edge.index]); }
      }
      if (focus && !relevant) relevant = new Set(graph.edges.filter(e => focus.has(e.from) || focus.has(e.to)).map(e => e.index));
      const neighbors = new Set(focus || []);
      if (relevant) for (const edge of graph.edges) if (relevant.has(edge.index)) { neighbors.add(edge.from); neighbors.add(edge.to); }
      for (const [id, item] of nodeEls) {
        item.classList.toggle('faded', Boolean(focus && !neighbors.has(id)));
        item.classList.toggle('selected', query ? focus.has(id) : selected?.kind === 'node' && selected.id === id);
        item.setAttribute('aria-pressed', String(selected?.kind === 'node' && selected.id === id));
      }
      for (const [index, item] of edgeEls) {
        for (const part of [item, edgeLabelEls.get(index)].filter(Boolean)) {
          part.classList.toggle('faded', Boolean(relevant && !relevant.has(index)));
          part.classList.toggle('selected', selected?.kind === 'edge' && selected.index === index);
        }
        item.setAttribute('aria-pressed', String(selected?.kind === 'edge' && selected.index === index));
      }
      $('stats').textContent = t("{0} 人物・項目 / {1} 関係{2}", graph.nodes.length, graph.edges.length, query ? t(" / 検索 {0} 件", matches.length) : '');
    }
    function applyBends(bends) {
      state = G.withBends(state, bends);
      paintEdges(); highlight(); describeSelection();
      save();
    }
    function beginBendDrag(event, route) {
      if (event.button !== 0 || drag || issueMessages.length) return;
      event.preventDefault(); event.stopPropagation();
      const target = bendTargets.get(route.edge.index);
      drag = { type: 'bend', index: route.edge.index, target, bend: route.bend, origin: localPoint(event),
        scale: camera.scale, moved: false, pointer: event.pointerId, amount: route.bend.offset };
      svg.setPointerCapture(event.pointerId); svg.classList.add('dragging');
    }
    function previewBend(interaction) {
      const { bend, target, amount } = interaction;
      const originals = target.indexes.map(index => edgeRoutes.get(index));
      const preview = amount === bend.offset ? originals : bend.preview(amount);
      for (const route of preview) {
        const group = edgeEls.get(route.edge.index), label = edgeLabelEls.get(route.edge.index);
        for (const path of group.querySelectorAll('path')) path.setAttribute('d', route.d);
        if (label) {
          const original = edgeRoutes.get(route.edge.index).label;
          if (amount === bend.offset) label.removeAttribute('transform');
          else label.setAttribute('transform', `translate(${route.label.x - original.x} ${route.label.y - original.y})`);
        }
      }
    }
    function moveBend(interaction, point) {
      const dx = point.x - interaction.origin.x, dy = point.y - interaction.origin.y;
      if (Math.hypot(dx, dy) > 3) interaction.moved = true;
      if (!interaction.moved) return;
      const projected = G.bendDragOffset(interaction.bend, dx / interaction.scale, dy / interaction.scale);
      const amount = Math.abs(projected - interaction.bend.offset) <= 1e-7 ? interaction.bend.offset : projected;
      if (amount === interaction.amount) return;
      interaction.amount = amount;
      previewBend(interaction);
    }
    function beginNodeDrag(event, node) {
      if (event.button !== 0 || drag) return;
      event.preventDefault(); event.stopPropagation();
      const p = localPoint(event), w = worldPoint(p);
      drag = { type: 'node', node, origin: p, dx: node.x - w.x, dy: node.y - w.y, moved: false, pointer: event.pointerId };
      svg.setPointerCapture(event.pointerId); svg.classList.add('dragging');
    }
    svg.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag || event.target.closest('.node, .edge, .edge-label-group')) return;
      const p = localPoint(event);
      drag = { type: 'pan', origin: p, x: camera.x, y: camera.y, moved: false, pointer: event.pointerId };
      svg.setPointerCapture(event.pointerId); svg.classList.add('dragging');
    });
    svg.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const p = localPoint(event);
      if (drag.type === 'bend') { moveBend(drag, p); return; }
      if (Math.hypot(p.x - drag.origin.x, p.y - drag.origin.y) > 3) drag.moved = true;
      if (!drag.moved) return;
      if (drag.type === 'pan') {
        camera.x = drag.x + p.x - drag.origin.x; camera.y = drag.y + p.y - drag.origin.y; hasCamera = true; transform();
      } else {
        const w = worldPoint(p); drag.node.x = Math.max(-20000, Math.min(20000, w.x + drag.dx)); drag.node.y = Math.max(-20000, Math.min(20000, w.y + drag.dy));
        nodeEls.get(drag.node.id).setAttribute('transform', `translate(${drag.node.x} ${drag.node.y})`);
        if (!pendingFrame) { pendingFrame = true; requestAnimationFrame(() => { pendingFrame = false; if (graph) { paintEdges(); highlight(); } }); }
      }
    });
    function finishDrag(event, persist = true) {
      if (!drag || event.pointerId !== drag.pointer) return;
      const finished = drag; drag = null; svg.classList.remove('dragging');
      if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
      if (finished.type === 'bend') {
        if (event.type === 'pointerup') {
          moveBend(finished, localPoint(event));
          if (!finished.moved) select({ kind: 'edge', index: finished.index });
          else if (finished.amount !== finished.bend.offset) {
            applyBends({ ...state.edgeBends, [finished.target.key]: finished.amount });
          }
        } else if (finished.amount !== finished.bend.offset) {
          finished.amount = finished.bend.offset; previewBend(finished);
        }
        return;
      }
      if (finished.type === 'node') {
        if (finished.moved) {
          const original = graph.nodes.find(n => n.id === finished.node.id);
          state.positions ||= {};
          Object.defineProperty(state.positions, finished.node.id, { value: { x: finished.node.x, y: finished.node.y, source: G.signature(original) }, writable: true, configurable: true, enumerable: true });
        }
        // Dragging preserves both the current selection and the details mode.
        if (!finished.moved && event.type === 'pointerup') select({ kind: 'node', id: finished.node.id });
      } else if (!finished.moved && event.type === 'pointerup') select(null);
      if (persist) save();
    }
    function cancelDrag(persist = true) {
      if (drag) finishDrag({ pointerId: drag.pointer, type: 'cancel' }, persist);
    }
    // A captured gesture can end without a pointerup (capture loss, tab change
    // or navigation). Clear and release it once, retaining any moved position
    // but never interpreting cancellation as a click or a background pan.
    svg.addEventListener('pointerup', finishDrag); svg.addEventListener('pointercancel', finishDrag);
    svg.addEventListener('lostpointercapture', finishDrag);
    window.addEventListener('pointerup', finishDrag); window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('blur', () => cancelDrag());
    window.addEventListener('pagehide', () => cancelDrag());
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancelDrag(); });
    svg.addEventListener('wheel', event => { event.preventDefault(); zoom(Math.exp(-Math.max(-100, Math.min(100, event.deltaY)) * .0025), localPoint(event)); }, { passive: false });
    svg.addEventListener('keydown', event => {
      if (event.key === 'Escape') select(null);
      if (event.target !== svg) return;
      if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom(1.2); }
      if (event.key === '-') { event.preventDefault(); zoom(1 / 1.2); }
      if (event.key.toLowerCase() === 'f') { event.preventDefault(); fit(); }
    });

    function buildSvg() {
      if (drag?.type === 'bend') cancelDrag();
      const box = G.bounds(positioned, paths), pad = 50, titleSpace = 54;
      const root = svgEl('svg', { width: Math.ceil(box.width + pad * 2), height: Math.ceil(box.height + pad * 2 + titleSpace), viewBox: `${box.x - pad} ${box.y - pad - titleSpace} ${box.width + pad * 2} ${box.height + pad * 2 + titleSpace}` });
      const bg = getComputedStyle(document.body).backgroundColor, fg = getComputedStyle(document.body).color;
      root.append(svgEl('title', {}, graph.title), svgEl('desc', {}, graph.description));
      root.append(svgEl('rect', { x: box.x - pad, y: box.y - pad - titleSpace, width: box.width + pad * 2, height: box.height + pad * 2 + titleSpace, fill: bg }));
      root.append(svgEl('text', { x: box.x, y: box.y - pad - 13, fill: fg, 'font-size': 23, 'font-family': 'sans-serif', 'font-weight': 600 }, graph.title));
      root.append($('defs').cloneNode(true));
      for (const layer of [$('edges'), $('edge-labels'), $('nodes')]) {
        const clone = layer.cloneNode(true);
        const originals = [layer, ...layer.querySelectorAll('*')], copies = [clone, ...clone.querySelectorAll('*')];
        originals.forEach((original, i) => {
          const target = copies[i], css = getComputedStyle(original);
          for (const prop of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'font-family', 'font-size', 'font-weight']) {
            const value = css.getPropertyValue(prop);
            if (value && !value.includes('var(')) target.setAttribute(prop, value);
          }
          if (original.classList.contains('edge-line')) target.setAttribute('stroke-width', '1.5');
          target.removeAttribute('class'); target.removeAttribute('tabindex'); target.removeAttribute('role'); target.removeAttribute('aria-pressed');
          target.removeAttribute('aria-label'); target.removeAttribute('aria-hidden'); target.removeAttribute('data-edge'); target.removeAttribute('id');
          if (original.classList.contains('selection') || original.classList.contains('edge-hit')) target.remove();
        });
        root.append(clone);
      }
      // The graph bounds do not include the title. Measure the rendered title
      // in an isolated hidden SVG so a long title is not clipped in either host.
      root.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
      document.body.append(root);
      try {
        const title = root.querySelector('text');
        const width = typeof title.getBBox === 'function' ? title.getBBox().width : Array.from(graph.title).length * 30;
        const fullWidth = Math.max(box.width + pad * 2, width + pad * 2);
        root.setAttribute('width', Math.ceil(fullWidth));
        root.setAttribute('viewBox', `${box.x - pad} ${box.y - pad - titleSpace} ${fullWidth} ${box.height + pad * 2 + titleSpace}`);
        root.querySelector('rect').setAttribute('width', fullWidth);
      } finally { root.remove(); root.removeAttribute('style'); }
      return new XMLSerializer().serializeToString(root);
    }
    let exporting = false;
    function syncExport() {
      $('export').disabled = exporting || !capabilities.exportSvg || !graph?.nodes.length || issueMessages.length > 0;
    }
    async function exportSvg() {
      if (exporting) return;
      let result;
      if (!capabilities.exportSvg || !graph || !positioned.length || issueMessages.length) {
        result = { ok: false, message: t("設定エラーがなく、人物のある図を開いてからSVGを出力してください。") };
      } else if (capabilities.persistEdits === false && editor?.hasPendingChanges()) {
        result = { ok: false, message: t("未反映の入力があります。反映するか、編集画面で破棄を選んでからSVGを出力してください。入力は保持しています。") };
      } else {
        exporting = true; syncExport();
        try { result = await host.exportSvg(buildSvg()); }
        catch (error) { result = { ok: false, message: String(error.message || error) }; }
        finally { exporting = false; syncExport(); }
      }
      // Legacy VS Code export is fire-and-forget and reports via the host UI.
      // Do not interpret its undefined return value as a completed save.
      if (result) onExportResult(result);
    }
    if (capabilities.openSource) $('open-source').addEventListener('click', () => host.openSource());
    $('fit').addEventListener('click', () => fit());
    $('toggle-details').addEventListener('click', () => setUi('details', !state.ui?.details));
    $('close-details').addEventListener('click', () => setUi('details', false));
    $('focus').addEventListener('click', () => { $('more-menu').open = false; setUi('focus', true); });
    $('exit-focus').addEventListener('click', () => setUi('focus', false));
    if (capabilities.viewStorage) {
      $('open-view').addEventListener('click', () => { save(); host.openView(); });
      $('save-view').addEventListener('click', () => { save(); host.saveView(); });
      $('reload-view').addEventListener('click', () => host.reloadView());
    }
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || drag?.type !== 'bend') return;
      e.preventDefault(); e.stopPropagation(); cancelDrag();
    }, true);
    document.addEventListener('keydown', e => { if ($('config-editor').open) return; if (e.key === 'Escape') { const menu = $('more-menu'); if (menu.open && menu.contains(document.activeElement)) menu.querySelector('summary').focus(); menu.open = false; if (state.ui?.focus) setUi('focus', false); } });
    document.addEventListener('pointerdown', e => { if (!$('more-menu').contains(e.target)) $('more-menu').open = false; });
    $('zoom-in').addEventListener('click', () => zoom(1.2)); $('zoom-out').addEventListener('click', () => zoom(1 / 1.2));
    $('clear-selection').addEventListener('click', () => { $('search').value = ''; select(null); });
    $('search').addEventListener('input', highlight);
    $('layout').addEventListener('change', () => { if (!graph) return; if (drag?.type === 'bend') cancelDrag(); state.layout = $('layout').value; state.positions = {}; positioned = G.layout(graph, state.layout); render(); fit(); });
    $('reset').addEventListener('click', () => { if (!graph) return; if (drag?.type === 'bend') cancelDrag(); state.positions = {}; positioned = G.layout(graph, state.layout); render(); fit(); });
    $('export').addEventListener('click', exportSvg);
    new ResizeObserver(() => {
      const rect = svg.getBoundingClientRect();
      if (!hasCamera && graph) fit(false);
      else if (lastSize && hasCamera) { camera.x += (rect.width - lastSize.width) / 2; camera.y += (rect.height - lastSize.height) / 2; transform(); }
      lastSize = { width: rect.width, height: rect.height };
    }).observe(svg);
    new MutationObserver(() => {
      if (!graph) return;
      render();
      if (drag?.type === 'bend' && drag.moved) previewBend(drag);
    }).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
    host.onView(message => {
      initializingView = true;
      cancelDrag(false); // The host has already published a new view; do not overwrite it.
      // A different document must not inherit selection, camera or positions.
      if (message.reset) {
        graph = null; positioned = []; paths = []; selected = null; bendTargets.clear(); $('search').value = '';
        camera = { x: 0, y: 0, scale: 1 }; hasCamera = false;
      }
      state = message.viewState || { version: 1 };
      deferredView = !!message.deferLayout;
      if (graph && !deferredView && state.edgeBends) state = G.withBends(state, G.reconcileBends(state.edgeBends, bendTargets));
      $('storage-file').textContent = message.fileName || '';
      applyUi(); restoreCamera();
      if (graph && !deferredView) { positioned = G.layout(graph, state.layout || graph.layout, state.positions); render(); }
    });
    if (capabilities.viewStorage) host.onStorage(message => {
      $('storage-error').hidden = message.status !== 'error';
      $('storage-error').textContent = message.status === 'error' ? t("表示データの保存・読込: {0}　「⋯」から保存先を開くか、配置を再読込できます。", message.message) : '';
      $('storage-status').textContent = message.status === 'error' ? t("表示データ未保存") : message.status === 'pending' ? t("配置を保存中…") : message.exists ? t("配置をファイルに保存済み") : t("操作後に配置を自動保存");
    });
    host.onConfig(message => {
      issueMessages = message.issues || [];
      $('error').hidden = !issueMessages.length;
      $('error').textContent = issueMessages.length ? t("{0} 設定を確認してください。\n", graph ? t("直前の有効な図を表示中。") : '') + issueMessages.slice(0, 5).map(e => t("{0}行: {1}", e.line, e.message)).join('\n') : '';
      statusText = issueMessages.length ? t("設定エラー") : message.dirty ? t("未保存の編集を反映中") : t("設定を反映済み");
      $('status').textContent = statusText; $('status').title = message.fileName || '';
      $('export').disabled = exporting || !capabilities.exportSvg || issueMessages.length > 0 || !(message.graph || graph)?.nodes.length;
      if (!message.graph) { if (drag?.type === 'bend') cancelDrag(false); return; }
      const first = !graph;
      // VS Code also republishes an unchanged config on panel visibility and
      // source-save events. Keep the rendered arrangement in that case: live
      // positions contain drag overrides, not every auto-layout coordinate.
      // A real graph/layout change still uses the existing layout rules.
      const sameGraph = !first && JSON.stringify(graph) === JSON.stringify(message.graph);
      const previousLayout = state.layout;
      cancelDrag(false);
      if (!sameGraph) bendTargets = G.bendTargets(message.graph.edges);
      graph = message.graph;
      if (message.edgeBends) state = G.withBends(state, message.edgeBends);
      else if (state.edgeBends) state = G.withBends(state, G.reconcileBends(state.edgeBends, bendTargets));
      if (message.rename?.kind === 'nodes') {
        const { from, to } = message.rename;
        if (Object.hasOwn(state.positions || {}, from)) {
          const positions = Object.assign(Object.create(null), state.positions);
          positions[to] = positions[from]; delete positions[from]; state.positions = positions;
        }
        if (selected?.kind === 'node' && selected.id === from) selected.id = to;
      }
      if (state.configLayout !== graph.layout || !['auto', 'circle'].includes(state.layout)) state.layout = graph.layout;
      state.configLayout = graph.layout; state.positions ||= {};
      const validIds = new Set(graph.nodes.map(n => n.id));
      for (const id of Object.keys(state.positions)) if (!validIds.has(id)) delete state.positions[id];
      $('layout').value = state.layout;
      $('title').textContent = graph.title; $('title').title = graph.title; $('description').textContent = graph.description;
      $('empty').hidden = graph.nodes.length !== 0;
      $('legend').replaceChildren(...graph.groups.map(g => badge(g.label, g.color)));
      if (message.restoreView || deferredView || !sameGraph || previousLayout !== state.layout) positioned = G.layout(graph, state.layout, state.positions);
      deferredView = false;
      render(); describeSelection();
      if (!hasCamera) requestAnimationFrame(() => { if (!hasCamera) fit(false); });
      else if (capabilities.viewCapture) save(first || initializingView);
      initializingView = false;
    });
    describeSelection(); host.ready();
    return { hasPendingEdits: () => editor?.hasPendingChanges() || false, captureView: () => save(false, false), finishInteraction: () => cancelDrag() };
  };
})();
