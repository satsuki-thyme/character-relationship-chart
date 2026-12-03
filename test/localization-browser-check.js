'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { parseConfig, graph: { bendTargets } } = require('../packages/core');
const { createTranslator } = require('../packages/core/localization');

const name = 'localization.relations.jsonc';
const original = '{"variables":{"text":"星の街"},"title":"var(text)","nodes":[{"id":"a","label":"遥","x":0,"y":0},{"id":"b","label":"凛","x":600,"y":0}],"edges":[{"from":"a","to":"b","label":"協力","shape":"curved"}]}';
const graph = parseConfig(original).graph;
const sidecar = JSON.stringify({ version: 2, edgeBends: { [bendTargets(graph.edges).get(0).key]: 160 } });
const file = (name, text) => ({ name, mimeType: 'application/json', buffer: Buffer.from(text) });

async function run(browser, base, language, capture) {
  const context = await browser.newContext({ locale: language === 'ja' ? 'ja-JP' : 'fr-FR', offline: true, viewport: { width: 1200, height: 900 } });
  const page = await context.newPage(), t = createTranslator(language), requests = [], errors = [];
  context.on('request', r => { if (/^https?:/.test(r.url())) requests.push(r.url()); });
  context.on('page', tab => tab.on('pageerror', e => errors.push(e.message)));
  page.on('pageerror', e => errors.push(e.message));
  page.on('dialog', d => d.accept());

  try {
    await page.goto(base.href);
    const title = language === 'ja' ? '星明かりの旅' : 'Journey by Starlight';
    await page.waitForFunction(title => document.querySelector('#title').textContent === title, title);
    assert.equal(await page.locator('html').getAttribute('lang'), language);
    assert.equal(await page.locator('#edit-config').textContent(), t('編集'));
    assert.equal(await page.locator('#search').getAttribute('aria-label'), t('名前や説明を検索'));
    const download = async id => {
      const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#' + id).click()]);
      return { name: download.suggestedFilename(), text: await fs.readFile(await download.path(), 'utf8') };
    };
    const sample = await download('web-download');
    const expected = language === 'ja' ? 'characters.relations.jsonc' : 'characters.en.relations.jsonc';
    assert.equal(sample.name, expected);
    assert.equal(sample.text, await fs.readFile(new URL(expected, base), 'utf8'));
    if (capture) await page.screenshot({ path: path.join(capture, 'chart-' + language + '.png') });
    await page.locator('#edit-config').click();
    await page.locator('[data-kind="nodes"]').click();
    if (capture) await page.screenshot({ path: path.join(capture, 'editor-' + language + '.png') });
    await page.locator('#edit-close').click();

    await page.setViewportSize({ width: 320, height: 680 });
    await page.locator('#web-files').setInputFiles([file(name, original), file(name + '.view.json', sidecar)]);
    await page.waitForFunction(() => document.querySelector('#title').textContent === '星の街' && document.querySelector('.edge-line'));
    const shown = await page.locator('.edge-line').getAttribute('d');
    await page.locator('#edit-config').click();
    await page.locator('[data-kind="edges"]').click();
    await page.locator('#edit-edge-search').fill('遥');
    assert.match(await page.locator('#edit-list .edit-item').textContent(), /協力.*遥/);
    await page.locator('#field-description').fill('var(missing)');
    await page.locator('#edit-save').click();
    await page.waitForFunction(message => document.querySelector('#edit-message.is-error')?.textContent.includes(message), t('変数「{0}」が定義されていません。', 'missing'));
    assert.equal(await page.locator('#field-description').inputValue(), 'var(missing)');
    await page.locator('#field-description').fill('');
    await page.locator('#edit-save').click();
    await page.waitForFunction(message => document.querySelector('#edit-message')?.textContent.includes(message), t('相関図に反映しました。ファイルを残すには利用可能な「保存」または「設定をダウンロード」を使ってください。'));
    await page.locator('#edit-close').click();
    const current = await download('web-download');
    assert.equal(parseConfig(current.text).config.title, 'var(text)');
    const view = await download('web-view-download');
    assert.equal(JSON.parse(view.text).version, 2);
    const other = language === 'ja' ? 'en' : 'ja';
    const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('a[lang="' + other + '"]').click()]);
    await tab.waitForFunction(locale => document.documentElement.lang === locale && document.querySelectorAll('.node').length === 6, other);
    assert.equal(await page.locator('#title').textContent(), '星の街');
    await page.locator('#web-files').setInputFiles([file(name, current.text), file(name + '.view.json', view.text)]);
    await page.waitForFunction(previous => document.querySelector('.edge-line')?.getAttribute('d') === previous, shown);
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: browser.version(), language, width: 320, sample: expected, requests, errors }));
  } finally { await context.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CRC_BROWSER_EXECUTABLE || undefined });
  try {
    const base = pathToFileURL(path.join(process.env.CRC_WEB_DIR, 'index.html'));
    for (const language of ['en', 'ja']) await run(browser, base, language, process.env.CRC_CAPTURE_DIR);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
