'use strict';
const { japanese } = require('./localization');
const jsonc = require('jsonc-parser');

const PALETTE = ['#55b8ad', '#c29de8', '#e4b66a', '#78aee8', '#e797b0', '#92bb74'];
const LIMITS = { nodes: 200, edges: 1000, groups: 50, text: 2 * 1024 * 1024 };
const COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const VARIABLE_NAME = /^[^\s()\\\x00-\x1f\x7f]{1,64}(?![\s\S])/;
const VARIABLE_REFERENCE = /^(\\*)var\(([^\s()\\\x00-\x1f\x7f]{1,64})\)(?![\s\S])/;
const MAX_VARIABLES = 256;
const MAX_VARIABLE_LENGTH = 4000;

function createVariableResolver(definitions, fail, t) {
  if (!definitions || typeof definitions !== 'object' || Array.isArray(definitions)) {
    fail(t("variables は名前と値を指定するオブジェクトにしてください。"), ['variables']);
    return;
  }
  const entries = Object.entries(definitions);
  if (entries.length > MAX_VARIABLES) {
    fail(t("変数は{0}個以下にしてください。", MAX_VARIABLES), ['variables']);
    return;
  }
  let invalid = false;
  for (const [name, value] of entries) {
    const path = ['variables', name];
    if (!VARIABLE_NAME.test(name)) {
      fail(t("変数名は空白・括弧・バックスラッシュ・制御文字を含まない64文字以内の名前にしてください。"), path);
      invalid = true;
    }
    if (typeof value !== 'string' || value.length > MAX_VARIABLE_LENGTH) {
      fail(t("変数の値は{0}文字以内の文字列にしてください。", MAX_VARIABLE_LENGTH), path);
      invalid = true;
    }
  }
  if (invalid) return;

  const resolved = new Map(), active = new Set();
  function resolve(value, path) {
    const match = typeof value === 'string' && VARIABLE_REFERENCE.exec(value);
    if (!match) return value;
    const [, escape, name] = match;
    if (escape) return value.slice(1);
    if (!Object.hasOwn(definitions, name)) {
      fail(t("変数「{0}」が定義されていません。", name), path);
      return;
    }
    if (active.has(name)) {
      const chain = [...active];
      fail(t("変数が循環しています（{0}）。", [...chain.slice(chain.indexOf(name)), name].join(' → ')), path);
      return;
    }
    if (!resolved.has(name)) {
      active.add(name);
      resolved.set(name, resolve(definitions[name], ['variables', name]));
      active.delete(name);
    }
    return resolved.get(name);
  }
  for (const [name, value] of entries) {
    if (resolved.has(name)) continue;
    active.add(name);
    resolved.set(name, resolve(value, ['variables', name]));
    active.delete(name);
  }
  return resolve;
}

function parseConfig(text, t = japanese) {
  const issues = [];
  const fail = (message, path = [], offset, length) => {
    const node = tree && jsonc.findNodeAtLocation(tree, path);
    issues.push({ message, offset: offset ?? node?.offset ?? 0, length: Math.max(1, length ?? node?.length ?? 1) });
  };
  let tree;
  if (text.length > LIMITS.text) return { issues: [{ message: t("設定ファイルは2 Mi文字以内にしてください。"), offset: 0, length: 1 }] };
  const errors = [];
  const input = text.charCodeAt(0) === 0xfeff ? ' ' + text.slice(1) : text;
  tree = jsonc.parseTree(input, errors, { allowTrailingComma: true, disallowComments: false });
  if (errors.length) return { issues: errors.slice(0, 30).map(e => ({
    message: t("JSONの書式に誤りがあります（{0}）。", jsonc.printParseErrorCode(e.error)), offset: e.offset, length: Math.max(e.length, 1)
  })) };
  if (!tree || tree.type !== 'object') {
    fail(t("設定全体を { } で囲んだオブジェクトにしてください。"));
    return { issues };
  }
  // Duplicate keys are almost always an editing mistake; JSON.parse alone misses them.
  function duplicateKeys(node) {
    if (node.type === 'object') {
      const keys = new Set();
      for (const property of node.children || []) {
        const key = property.children[0];
        if (keys.has(key.value)) fail(t("「{0}」が同じオブジェクト内で重複しています。", key.value), [], key.offset, key.length);
        keys.add(key.value);
      }
    }
    for (const child of node.children || []) duplicateKeys(child);
  }
  duplicateKeys(tree);
  const config = jsonc.getNodeValue(tree);
  let resolve;
  if (Object.hasOwn(config, 'variables')) {
    if (!issues.length) resolve = createVariableResolver(config.variables, fail, t);
    if (issues.length) return { issues: issues.slice(0, 30) };
  }
  const resolveFields = (value, path, keys) => {
    if (!resolve || !value || typeof value !== 'object' || Array.isArray(value)) return value;
    const out = { ...value };
    for (const key of keys) {
      if (Object.hasOwn(out, key)) out[key] = resolve(out[key], [...path, key]);
    }
    return out;
  };
  const data = resolveFields(config, [], ['title', 'description']);
  const object = (value, path) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) { fail(t("オブジェクトを指定してください。"), path); return false; }
    return true;
  };
  const fields = (value, allowed, path) => {
    for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(t("未対応の項目「{0}」があります。", key), [...path, key]);
  };
  const string = (value, path, required = false, max = 200) => {
    if (value === undefined && !required) return;
    if (typeof value !== 'string' || (required && !value.trim()) || (typeof value === 'string' && value.length > max)) {
      fail(t("{0}文字列（{1}文字以内）を指定してください。", required ? t("空でない") : '', max), path);
    }
  };
  const color = (value, path) => {
    if (value !== undefined && (typeof value !== 'string' || !COLOR.test(value))) fail(t("色は #55b8ad または #abc の形式で指定してください。"), path);
  };
  const option = (value, choices, path) => {
    if (value !== undefined && !choices.includes(value)) fail(t("{0} のいずれかを指定してください。", choices.join(' / ')), path);
  };
  const array = (value, path, max, required) => {
    if (value === undefined && !required) return [];
    if (!Array.isArray(value)) { fail(t("配列 [ ] を指定してください。"), path); return []; }
    if (value.length > max) fail(t("要素数を{0}個以下にしてください。", max), path);
    return value.slice(0, max);
  };
  const entries = (kind, required, keys) => array(data[kind], [kind], LIMITS[kind], required)
    .map((entry, index) => resolveFields(entry, [kind, index], keys));
  const groups = entries('groups', false, ['label', 'color']);
  const nodes = entries('nodes', true, ['label', 'description', 'color']);
  const edges = entries('edges', true, ['label', 'description', 'color']);
  if (resolve && issues.length) return { issues: issues.slice(0, 30) };

  fields(data, ['$schema', 'version', 'title', 'description', 'layout', 'groups', 'nodes', 'edges', 'variables'], []);
  string(data.$schema, ['$schema'], false, 2000);
  if (data.version !== undefined && data.version !== 1) fail(t("version は 1 を指定してください。"), ['version']);
  string(data.title, ['title']); string(data.description, ['description'], false, 4000);
  option(data.layout, ['auto', 'circle'], ['layout']);
  const groupIds = new Set(), nodeIds = new Set();
  groups.forEach((g, i) => {
    const p = ['groups', i]; if (!object(g, p)) return;
    fields(g, ['id', 'label', 'color'], p);
    string(g.id, [...p, 'id'], true, 100); string(g.label, [...p, 'label'], true);
    color(g.color, [...p, 'color']);
    if (groupIds.has(g.id)) fail(t("グループID「{0}」が重複しています。", g.id), [...p, 'id']);
    groupIds.add(g.id);
  });
  nodes.forEach((n, i) => {
    const p = ['nodes', i]; if (!object(n, p)) return;
    fields(n, ['id', 'label', 'group', 'groups', 'description', 'color', 'x', 'y'], p);
    string(n.id, [...p, 'id'], true, 100); string(n.label, [...p, 'label'], true);
    string(n.group, [...p, 'group'], false, 100); string(n.description, [...p, 'description'], false, 4000);
    color(n.color, [...p, 'color']);
    if (nodeIds.has(n.id)) fail(t("人物・項目ID「{0}」が重複しています。", n.id), [...p, 'id']);
    nodeIds.add(n.id);
    if (n.group !== undefined && n.groups !== undefined) fail(t("group と groups はどちらか一方だけ指定してください。"), p);
    const memberships = array(n.groups, [...p, 'groups'], LIMITS.groups, false);
    const seenGroups = new Set();
    memberships.forEach((id, j) => {
      const location = [...p, 'groups', j]; string(id, location, true, 100);
      if (!groupIds.has(id)) fail(t("グループ「{0}」が groups にありません。", id), location);
      if (seenGroups.has(id)) fail(t("所属グループ「{0}」が重複しています。", id), location);
      seenGroups.add(id);
    });
    if (n.group !== undefined && !groupIds.has(n.group)) fail(t("グループ「{0}」が groups にありません。", n.group), [...p, 'group']);
    if ((n.x === undefined) !== (n.y === undefined)) fail(t("固定位置には x と y の両方が必要です。"), p);
    for (const axis of ['x', 'y']) if (n[axis] !== undefined && (typeof n[axis] !== 'number' || !Number.isFinite(n[axis]) || Math.abs(n[axis]) > 20000)) {
      fail(t("座標は -20000〜20000 の数値で指定してください。"), [...p, axis]);
    }
  });
  const sets = new Map(), setShapes = new Map();
  edges.forEach((e, i) => {
    const p = ['edges', i]; if (!object(e, p)) return;
    fields(e, ['from', 'to', 'label', 'description', 'color', 'arrow', 'style', 'setId', 'shape'], p);
    for (const end of ['from', 'to']) {
      string(e[end], [...p, end], true, 100);
      if (typeof e[end] === 'string' && !nodeIds.has(e[end])) fail(t("人物・項目「{0}」が nodes にありません。", e[end]), [...p, end]);
    }
    if (e.setId !== undefined) {
      string(e.setId, [...p, 'setId'], true, 100);
      const pair = JSON.stringify([e.from, e.to].sort());
      if (sets.has(e.setId) && sets.get(e.setId) !== pair) fail(t("同じ setId は同じ2つの人物・項目を結ぶ線に指定してください。"), [...p, 'setId']);
      sets.set(e.setId, pair);
      if (e.shape && e.shape !== 'auto') {
        if (setShapes.has(e.setId) && setShapes.get(e.setId) !== e.shape) fail(t("同じ setId の線には同じ shape を指定してください。"), [...p, 'shape']);
        setShapes.set(e.setId, e.shape);
      }
      if (e.from === e.to) fail(t("setId は異なる2つの人物・項目を結ぶ線に指定してください。"), [...p, 'setId']);
    }
    string(e.label, [...p, 'label']); string(e.description, [...p, 'description'], false, 4000);
    color(e.color, [...p, 'color']);
    option(e.arrow, ['forward', 'both', 'none'], [...p, 'arrow']);
    option(e.style, ['solid', 'dashed', 'dotted'], [...p, 'style']);
    option(e.shape, ['auto', 'straight', 'curved'], [...p, 'shape']);
    if (e.from === e.to && e.shape === 'straight') fail(t("自分自身を結ぶ線は auto または curved にしてください。"), [...p, 'shape']);
  });
  if (issues.length) return { issues: issues.slice(0, 30) };
  const normalizedGroups = groups.map((g, i) => ({ ...g, color: g.color || PALETTE[i % PALETTE.length] }));
  const groupMap = new Map(normalizedGroups.map(g => [g.id, g]));
  return { issues: [], config, graph: {
    title: data.title || t("相関図"), description: data.description || '', layout: data.layout || 'auto',
    groups: normalizedGroups,
    nodes: nodes.map(n => {
      const memberships = n.groups || (n.group !== undefined ? [n.group] : []);
      return { ...n, groups: memberships, description: n.description || '', color: n.color || groupMap.get(memberships[0])?.color || PALETTE[0] };
    }),
    edges: edges.map((e, i) => ({ ...e, index: i, label: e.label || '', description: e.description || '', arrow: e.arrow || 'forward', style: e.style || 'solid', shape: (e.setId && setShapes.get(e.setId)) || e.shape || 'auto' }))
  } };
}
module.exports = { parseConfig, LIMITS };
