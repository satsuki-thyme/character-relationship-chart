'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { parseConfig, editConfig, encodeState, parseState, graph: { bendTargets } } = require('../packages/core');
const { selectLocale, createTranslator } = require('../packages/core/localization');

const ja = createTranslator('ja');
const en = createTranslator('en');

test('locale selection and translated diagnostics preserve input values and source ranges', () => {
  for (const name of ['ja', 'ja-JP', 'JA']) assert.equal(selectLocale(name), 'ja');
  for (const name of ['', 'en', 'fr-FR', 'javanese']) assert.equal(selectLocale(name), 'en');
  const text = '{"variables":{},"nodes":[{"id":"a","label":"var(未定義)"}],"edges":[]}';
  const [left] = parseConfig(text, ja).issues, [right] = parseConfig(text, en).issues;
  assert.deepEqual([left.offset, left.length], [right.offset, right.length]);
  assert.match(right.message, /未定義.*undefined/);
  assert.match(left.message, /定義されていません/);
  assert.equal(en('Line {0}: {1}', 2, 'var({1})'), 'Line 2: var({1})');
});

test('language does not change saved configuration, signatures or display data', () => {
  const source = '{"title":"星の街","nodes":[{"id":"a","label":"遥"},{"id":"b","label":"凛"}],"edges":[{"from":"a","to":"b","label":"協力"}]}';
  const operation = { kind: 'general', action: 'save', value: { title: '星の街', description: 'English / 日本語' } };
  assert.deepEqual(editConfig(source, operation, ja), editConfig(source, operation, en));
  const key = parsed => bendTargets(parsed.graph.edges).get(0).key;
  assert.equal(key(parseConfig(source, ja)), key(parseConfig(source, en)));
  for (const value of [{ version: 1 }, { version: 2, edgeBends: { [key(parseConfig(source))]: 120 } }]) {
    assert.equal(encodeState(value, false, en), encodeState(value, false, ja));
    assert.deepEqual(parseState(encodeState(value), en), parseState(encodeState(value), ja));
  }
});

test('both published samples keep the same topology and formatting conventions', () => {
  function read(name) {
    return parseConfig(fs.readFileSync(path.join(__dirname, '..', 'examples', name), 'utf8'));
  }
  const japanese = read('characters.relations.jsonc'), english = read('characters.en.relations.jsonc');
  for (const sample of [japanese, english]) assert.deepEqual(sample.issues, []);
  assert.equal(japanese.config.title, '星明かりの旅');
  assert.equal(english.config.title, 'Journey by Starlight');
  const strip = value => JSON.parse(JSON.stringify(value, (key, value) =>
    ['label', 'title', 'description'].includes(key) ? undefined : value));
  assert.deepEqual(strip(japanese.config), strip(english.config));
});
