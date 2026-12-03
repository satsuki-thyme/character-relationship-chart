'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseConfig, editConfig, graph: { bendTargets }, parseState } = require('../packages/core');
const { createWebHost } = require('../packages/web-adapter/host');
const { harness } = require('./helpers/vscode-harness');

const data = {
  version: 1,
  variables: { '題名': 'var(作品)', '作品': '星の街', accent: '#abc', relation: '協力' },
  title: 'var(題名)', description: '\\var(題名)',
  groups: [{ id: 'var(group)', label: 'var(作品)', color: 'var(accent)' }],
  nodes: [{ id: 'var(hero)', label: 'var(作品)', groups: ['var(group)'] }, { id: 'a', label: '説明にある var(作品)' }],
  edges: [{ from: 'var(hero)', to: 'a', label: 'var(relation)', description: 'var(題名)', color: 'var(accent)' }]
};
const source = () => '\uFEFF{ // keep header\r\n\t' + JSON.stringify(data, null, '\t').slice(3).replaceAll('\n', '\r\n');
const parse = value => parseConfig(JSON.stringify(value));
const empty = { nodes: [], edges: [] };

test('variables resolve by name, retain raw config, and only affect documented fields', () => {
  const { issues, config, graph } = parseConfig(source());
  assert.deepEqual(issues, []);
  assert.equal(config.title, 'var(題名)');
  assert.equal(config.variables['題名'], 'var(作品)');
  assert.equal(config.groups[0].color, 'var(accent)');
  assert.equal(graph.title, '星の街');
  assert.equal(graph.description, 'var(題名)');
  assert.equal(graph.groups[0].label, '星の街');
  assert.equal(graph.nodes[0].label, '星の街');
  assert.equal(graph.nodes[0].color, '#abc');
  assert.equal(graph.nodes[1].label, '説明にある var(作品)');
  assert.deepEqual(graph.nodes[0].groups, ['var(group)']);
  assert.equal(graph.edges[0].from, 'var(hero)');
  assert.equal(graph.edges[0].label, '協力');
  assert.equal(graph.edges[0].description, '星の街');
  assert.equal(graph.edges[0].color, '#abc');
});

test('whole strings without an opt-in stay literal and escapes work in references and definitions', () => {
  for (const title of ['var(old)', '\\var(old)', '\\\\var(old)', 'var(old)\n']) {
    assert.equal(parse({ ...empty, title }).graph.title, title);
  }
  const variables = { escaped: '\\var(old)', ['__proto__']: 'prototype-like name', constructor: 'own value' };

  for (const [raw, displayed] of [
    ['var(escaped)', 'var(old)'], ['\\\\var(old)', '\\var(old)'],
    ['before var(old)', 'before var(old)'], ['var(old)\n', 'var(old)\n'],
    ['var(__proto__)', 'prototype-like name'], ['var(constructor)', 'own value']
  ]) assert.equal(parse({ ...empty, variables, title: raw }).graph?.title, displayed);
  assert.match(parse({ ...empty, variables: {}, title: 'var(constructor)' }).issues[0].message, /定義されていません/);
  assert.equal(parse({ ...empty, variables: { old: 'resolved' }, $schema: 'var(old)' }).config.$schema, 'var(old)');
});

test('duplicate definitions point to the second key and undefined or cycles point to the reference', () => {
  const duplicate = '\uFEFF{"variables":{"name":"first","\\u006eame":"second"},"nodes":[],"edges":[]}';
  const cases = [
    [duplicate, /重複/, '"\\u006eame"'],
    [JSON.stringify({ ...empty, variables: {}, title: 'var(missing)' }), /定義されていません/, '"var(missing)"'],
    [JSON.stringify({ ...empty, variables: { unused: 'var(missing)' } }), /定義されていません/, '"var(missing)"'],
    [JSON.stringify({ ...empty, variables: { a: 'var(b)', b: 'var(a)' } }), /a → b → a/, '"var(a)"'],
    [JSON.stringify({ ...empty, variables: { self: 'var(self)' } }), /self → self/, '"var(self)"']
  ];
  for (const [text, diagnosis, token] of cases) {
    const result = parseConfig(text);
    assert.equal(result.graph, undefined);
    assert.equal(result.config, undefined);
    assert.equal(result.issues.length, 1);
    const [{ message, offset, length }] = result.issues;
    assert.match(message, diagnosis);
    assert.equal(text.slice(offset, offset + length), token);
  }
});

test('validation applies the existing field rules after expansion and bounds variables', () => {
  const patch = value => parse({ ...data, ...value }).issues.map(issue => issue.message).join('\n');
  assert.match(patch({ variables: [] }), /オブジェクト/);
  assert.match(patch({ variables: { 'bad name': 'text' } }), /変数名/);
  assert.match(patch({ variables: { value: 3 } }), /文字列/);
  assert.match(patch({ variables: { value: 'a'.repeat(4001) } }), /4000/);
  assert.match(patch({ variables: Object.fromEntries(Array.from({ length: 257 }, (_, i) => [i, 'v'])) }), /256/);
  assert.match(patch({ variables: { ...data.variables, '作品': 'a'.repeat(201) } }), /200文字/);
  assert.match(patch({ variables: { ...data.variables, '作品': ' ' } }), /空でない/);
  assert.match(patch({ variables: { ...data.variables, accent: 'red' } }), /色は/);
  assert.match(patch({ layout: 'var(作品)' }), /auto \/ circle/);
  assert.match(patch({ edges: [{ from: 'var(hero)', to: 'a', shape: 'var(作品)' }] }), /straight/);
  assert.equal(parse({ ...empty, variables: {}, title: '\\'.repeat(195) + 'var(a)' }).graph.title.length, 200);
  assert.match(parse({ ...empty, variables: {}, title: '\\'.repeat(196) + 'var(a)' }).issues[0].message, /200文字/);
});

test('core GUI edits preserve untouched expressions, comments, BOM and CRLF', () => {
  const text = source();
  const parsed = parseConfig(text);
  const operation = { kind: 'nodes', action: 'save', index: 0, value: { ...parsed.config.nodes[0], description: 'var(題名)' } };
  const saved = editConfig(text, operation);
  assert.ok(saved.text.startsWith('\uFEFF{ // keep header\r\n'));
  assert.equal(saved.text.replaceAll('\r\n', '').includes('\n'), false);
  assert.deepEqual(saved.config.variables, parsed.config.variables);
  assert.equal(saved.config.nodes[0].label, 'var(作品)');
  assert.equal(parseConfig(saved.text).graph.nodes[0].description, '星の街');
  assert.throws(() => editConfig(saved.text, { ...operation, value: { ...operation.value, color: 'var(missing)' } }), /定義されていません/);
  const replaced = editConfig(saved.text, { ...operation, value: { ...operation.value, label: '別名' } });
  assert.equal(replaced.config.nodes[0].label, '別名');
  assert.equal(replaced.config.edges[0].label, 'var(relation)');
});

const bendKey = parsed => bendTargets(parsed.edges).get(0).key;
test('the same resolved edge keeps its view version 2 bend key and accepts version 1 views', () => {
  const { graph } = parse(data);
  const equivalent = structuredClone(data);
  equivalent.edges[0] = { from: 'var(hero)', to: 'a', label: '協力', description: '星の街', color: '#abc' };
  assert.deepEqual(parse(equivalent).graph, graph);
  assert.equal(bendKey(parse(equivalent).graph), bendKey(graph));
  equivalent.variables.relation = '別の関係';
  assert.notEqual(bendKey(parse({ ...data, variables: equivalent.variables }).graph), bendKey(graph));
  assert.equal(parseState('{"version":1}').version, 1);
  assert.equal(parseState(JSON.stringify({ version: 2, edgeBends: { [bendKey(graph)]: 80 } })).edgeBends[bendKey(graph)], 80);
});

test('Web direct saves preserve definitions, reject external definition changes and permit local recovery', async () => {
  const original = source();
  let disk = original, writes = 0, latest, downloaded;
  const handle = {
    kind: 'file', name: 'cast.jsonc',
    getFile: async () => new File([disk], 'cast.jsonc'),
    requestPermission: async () => 'granted',
    async createWritable() {
      writes++;
      let pending;
      return { write: async bytes => { pending = Buffer.from(bytes).toString(); }, close: async () => { disk = pending; }, abort: async () => {} };
    }
  };
  const host = createWebHost({ downloadText: text => { downloaded = text; } });
  host.onConfig(update => { latest = update; });
  assert.equal((await host.openHandle(handle)).ok, true);
  const apply = description => host.editConfig({ kind: 'general', action: 'save', value: { title: 'var(題名)', description } }, latest.documentVersion);
  assert.equal((await apply('初回')).ok, true);
  assert.equal((await host.saveConfig()).ok, true);
  assert.match(disk, /"title": "var\(題名\)"/);
  assert.deepEqual(parseConfig(disk).config.variables, parseConfig(original).config.variables);
  assert.equal((await host.openHandle(handle)).ok, true);
  assert.equal(latest.graph.title, '星の街');
  assert.equal((await apply('var(作品)')).ok, true);
  const external = disk.replace('星の街', '月の街');
  disk = external;
  assert.equal((await host.saveConfig()).status, 'conflict');
  assert.equal(writes, 1);
  assert.equal(disk, external);
  assert.equal((await host.downloadConfig()).ok, true);
  assert.equal(parseConfig(downloaded).config.description, 'var(作品)');
  assert.equal(parseConfig(downloaded).graph.title, '星の街');
});

test('VS Code rejects external changes before editing and reopens saved expressions and bends', async () => {
  const h = harness();
  try {
    const uri = h.Uri.parse('file:///work/variables.jsonc'), document = h.document(uri, source());
    const open = h.commands.get('characterRelationshipChart.open');
    await open(uri);
    await h.created[0].receive({ type: 'ready' });
    const parsed = parseConfig(document.text), key = bendKey(parsed.graph);
    const state = { version: 2, edgeBends: { [key]: 80 } };
    await h.created[0].receive({ type: 'viewState', state });
    await h.created[0].receive({ type: 'saveView' });
    const apply = requestId => h.created[0].receive({ type: 'editConfig', requestId, baseVersion: document.version,
      operation: { kind: 'general', action: 'save', value: { title: 'var(題名)', description: 'var(作品)' } } });
    const external = document.text.replace('星の街', '月の街');
    h.files.set(uri.toString(), Buffer.from(external));
    await apply(1);
    assert.equal(h.messages.at(-1).ok, false);
    assert.equal(h.files.get(uri.toString()).toString(), external);
    h.files.set(uri.toString(), Buffer.from(document.text));
    await apply(2);
    assert.equal(h.messages.at(-1).ok, true);
    const saved = parseConfig(h.files.get(uri.toString()).toString());
    assert.equal(saved.config.title, 'var(題名)');
    assert.equal(saved.config.description, 'var(作品)');
    assert.equal(saved.graph.description, '星の街');
    h.created[0].dispose();
    await open(uri);
    await h.created[1].receive({ type: 'ready' });
    assert.equal(h.messages.filter(message => message.type === 'init').at(-1).viewState.edgeBends[key], 80);
    assert.equal(h.messages.at(-1).graph.title, '星の街');
  } finally { await h.dispose(); }
});
