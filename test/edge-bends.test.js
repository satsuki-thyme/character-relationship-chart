'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { parseConfig, graph: G, parseState, encodeState } = require('../packages/core');
const { createWebHost } = require('../packages/web-adapter/host');
const { harness } = require('./helpers/vscode-harness');

const nodes = [{ id: 'a', label: 'A', x: 0, y: 0 }, { id: 'b', label: 'B', x: 600, y: 0 }];
const edge = { from: 'a', to: 'b', label: '関係', arrow: 'both', style: 'dashed' };
const config = (edges = [edge], people = nodes) => '{ // keep コメント\n' +
  '"nodes":' + JSON.stringify(people) + ',"edges":' + JSON.stringify(edges) + '}\n';
const graph = (...args) => parseConfig(config(...args)).graph;
const key = model => G.bendTargets(model.edges).get(0).key;
const bendsOf = (model, amount) => ({ [key(model)]: amount });
const state = (model, amount) => G.withBends({ version: 1 }, bendsOf(model, amount));

test('curves use the manual side, update their attachment and labels and keep straight lines straight', () => {
  const model = graph([edge, { ...edge, shape: 'straight' }]);
  const targets = G.bendTargets(model.edges);
  const [automatic, straight] = G.routes(nodes, model.edges, {}, targets);
  const [positive, stillStraight] = G.routes(nodes, model.edges, bendsOf(model, 260), targets);
  const [negative] = G.routes(nodes, model.edges, bendsOf(model, -260), targets);
  assert.equal(targets.has(1), false);
  assert.equal(straight.d, stillStraight.d);
  assert.match(positive.d, /^M .* Q /);
  assert.ok(positive.label.y > automatic.label.y && negative.label.y < automatic.label.y);
  assert.notEqual(positive.d.split(' Q ')[0], automatic.d.split(' Q ')[0]);
  assert.equal(automatic.bend.preview(260)[0].d, positive.d);
  const bounds = G.bounds(nodes, [positive, negative]);
  assert.ok(bounds.y < negative.label.y && bounds.y + bounds.height > positive.label.y);
  const coincident = G.routes([{ ...nodes[0] }, { ...nodes[1], x: 0 }], model.edges, bendsOf(model, 260), targets);
  assert.equal(coincident[0].bend, undefined);
  assert.doesNotMatch(coincident[0].d, /NaN|Infinity/);
});

test('sets share a bend with reverse arrows and self relationships change loop height independently', () => {
  const model = graph([{ ...edge, setId: '一組' }, { from: 'b', to: 'a', setId: '一組', style: 'dotted' },
    { from: 'a', to: 'a', arrow: 'none', label: '自己' }]);
  const targets = G.bendTargets(model.edges);
  assert.equal(targets.get(0), targets.get(1));
  const base = G.routes(nodes, model.edges, {}, targets);
  const adjusted = G.routes(nodes, model.edges, { [targets.get(0).key]: -240, [targets.get(2).key]: 255 }, targets);
  assert.deepEqual(adjusted.slice(0, 2).map(route => route.parallel.centerOffset), [-240, -240]);
  assert.deepEqual(adjusted.slice(0, 2).map(route => route.parallel.lane), [-24, 24]);
  assert.equal(adjusted[1].edge.from, 'b');
  assert.match(adjusted[2].d, / C /);
  assert.ok(adjusted[2].label.y < base[2].label.y);
  assert.notEqual(adjusted[2].d, base[2].d);
  assert.ok(G.bendDragOffset(adjusted[2].bend, 0, 10000) >= 0);
  assert.equal(G.bendDragOffset(adjusted[2].bend, 0, -1e7), G.BEND_LIMIT);
});

test('ordering, external edits and duplicates cannot reuse the index of a different relation', () => {
  const other = { ...edge, label: '別' };
  const stored = bendsOf(graph(), 250);
  const ordered = graph([other, edge]);
  const routes = G.routes(nodes, ordered.edges, stored);
  assert.notEqual(routes[0].bend.offset, 250);
  assert.equal(routes[1].bend.offset, 250);
  assert.deepEqual(G.reconcileBends(stored, G.bendTargets(graph([other]).edges)), {});
  const identical = graph([edge, edge]);
  assert.equal(G.bendTargets(identical.edges).size, 0);
  assert.deepEqual(G.routes(nodes, identical.edges, stored).map(route => route.d),
    G.routes(nodes, identical.edges).map(route => route.d));
});

test('display formats validate versions, bend targets and size and write canonical output', () => {
  const original = parseState('{"version":1}');
  assert.equal(original.version, 1);
  const href = key(graph());
  assert.equal(parseState(encodeState(state(graph(), 0))).edgeBends[href], 0);
  assert.equal(parseState(encodeState(G.withBends(state(graph(), 12), {}))).version, 1);
  for (const value of [
    { version: 1, edgeBends: { [href]: 23 } }, { version: 2 }, { version: 2, edgeBends: {} },
    { version: 2, edgeBends: { invalid: 1 } }, { version: 2, edgeBends: { [href]: G.BEND_LIMIT + 1 } }
  ]) assert.throws(() => parseState(JSON.stringify(value)));
  const max = Object.fromEntries(Array.from({ length: 1000 }, (_, i) => ['e-' + i.toString(16).padStart(16, '0'), 1234.567890123]));
  const encoded = encodeState({ version: 2, edgeBends: max });
  assert.ok(encoded.length < 200000);
  assert.equal(Object.keys(parseState(encoded).edgeBends).length, 1000);
  assert.throws(() => encodeState({ version: 2, edgeBends: { ...max, 's-0123456789abcdef': 500 } }));
});

test('Web records the bend and tracked ID rename with separate config and display baselines', async () => {
  let latest, downloaded;
  const host = createWebHost({ readText: file => file.text(), downloadText: text => { downloaded = text; } });
  host.onConfig(message => { latest = message; });
  assert.equal((await host.openFiles([new File([config()], 'cast.jsonc')])).ok, true);
  assert.equal(host.updateView(state(latest.graph, 250)).ok, true);
  assert.equal(host.getHistoryState().undoCount, 1);
  assert.equal(host.hasEdits(), false);
  assert.equal(host.hasViewEdits(), true);
  assert.equal((await host.downloadView()).ok, true);
  assert.equal(parseState(downloaded).edgeBends[key(latest.graph)], 250);
  assert.equal(host.undo().ok, true);
  assert.equal(host.getViewState().version, 1);
  assert.equal(host.redo().ok, true);
  assert.equal((await host.editConfig({ kind: 'nodes', action: 'save', index: 0, value: { ...nodes[0], id: 'z' } }, latest.documentVersion)).ok, true);
  assert.equal(host.getHistoryState().undoCount, 2);
  assert.equal(host.getViewState().edgeBends[key(latest.graph)], -250);
  assert.equal(host.undo().ok, true);
  assert.equal(host.getViewState().edgeBends[key(latest.graph)], 250);
  assert.equal(host.redo().ok, true);
  assert.equal((await host.editConfig({ kind: 'edges', action: 'delete', index: 0 }, latest.documentVersion)).ok, true);
  assert.equal(host.getViewState().version, 1);
  assert.equal(host.undo().ok, true);
  assert.equal(host.getViewState().edgeBends[key(latest.graph)], -250);
});

test('VS Code writes the bend, remaps the tracked ID rename, and reopens the same display', async () => {
  const h = harness();
  try {
    const uri = h.Uri.parse('file:///work/cast.jsonc'), doc = h.document(uri, config());
    const sidecar = uri.toString() + '.view.json';
    const open = h.commands.get('characterRelationshipChart.open');
    await open(uri);
    await h.created[0].receive({ type: 'ready' });
    const original = h.messages.at(-1).graph;
    await h.created[0].receive({ type: 'viewState', state: state(original, 175) });
    await h.created[0].receive({ type: 'saveView' });
    assert.equal(parseState(h.files.get(sidecar).toString()).edgeBends[key(original)], 175);
    assert.equal(h.files.get(uri.toString()).toString(), config());
    await h.created[0].receive({ type: 'editConfig', requestId: 1, baseVersion: doc.version, operation: {
      kind: 'nodes', action: 'save', index: 0, value: { ...nodes[0], id: 'z' }
    } });
    assert.equal(h.messages.at(-1).ok, true);
    const updated = parseConfig(doc.text).graph;
    assert.equal(parseState(h.files.get(sidecar).toString()).edgeBends[key(updated)], -175);
    assert.match(doc.text, /keep コメント/);
    h.created[0].dispose();
    await open(uri);
    await h.created[1].receive({ type: 'ready' });
    assert.equal(h.messages.filter(message => message.type === 'init').at(-1).viewState.edgeBends[key(updated)], -175);
    assert.deepEqual(h.errors, []);
  } finally { await h.dispose(); }
});
