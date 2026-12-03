'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { buildWeb } = require('../scripts/build-web');

(async () => {
  const output = process.env.CRC_WEB_DIR || await buildWeb(await fs.mkdtemp(path.join(os.tmpdir(), 'crc-relation-filter-')));
  const browser = await chromium.launch({
    executablePath: process.env.CRC_BROWSER_EXECUTABLE || undefined,
    args: process.env.CRC_BROWSER_ARGS ? JSON.parse(process.env.CRC_BROWSER_ARGS) : []
  });
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 670 }, offline: true });
    const errors = [], network = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    await page.goto(pathToFileURL(path.join(output, 'index.html')).href + '?lang=ja');
    const config = '{ // preserve this comment\n"nodes":[{"id":"a","label":"Alice"},{"id":"b","label":"花子"},{"id":"c","label":"Bob"}],"edges":[{"from":"a","to":"b","label":"First"},{"from":"b","to":"c","label":"Second"},{"from":"c","to":"c","label":"Third"}]}';
    await page.locator('#web-files').setInputFiles({ name: 'filter.jsonc', mimeType: 'application/json', buffer: Buffer.from(config) });
    await page.waitForFunction(() => document.querySelector('#web-file').textContent === 'filter.jsonc');
    const click = id => page.locator('#' + id).click();
    const download = async id => {
      const wait = page.waitForEvent('download'); await click(id);
      const file = await wait;
      return fs.readFile(await file.path(), 'utf8');
    };
    const viewBefore = await download('web-view-download');
    const openEdges = async () => { await click('edit-config'); await page.locator('[data-kind=edges]').click(); };
    const search = page.getByRole('searchbox', { name: 'キャラクター名で検索' });
    const rows = page.locator('#edit-list .edit-item');
    const names = () => rows.evaluateAll(list => list.map(row => row.firstChild.textContent));
    await openEdges();
    assert.deepEqual(await names(), ['First', 'Second', 'Third']);
    const pane = await page.locator('.editor-list-pane').boundingBox();
    const searchBox = await search.boundingBox();
    assert.ok(searchBox.x >= pane.x && searchBox.x + searchBox.width <= pane.x + pane.width);
    const session = await page.context().newCDPSession(page);
    await search.focus();
    await session.send('Input.imeSetComposition', { text: 'はな', selectionStart: 2, selectionEnd: 2 });
    assert.equal(await search.inputValue(), 'はな');
    assert.deepEqual(await names(), ['First', 'Second', 'Third']);
    await session.send('Input.insertText', { text: '花' });
    assert.deepEqual(await names(), ['First', 'Second']);
    await search.fill('oB');
    assert.deepEqual(await names(), ['Second', 'Third']);
    assert.equal(await search.evaluate(input => document.activeElement === input), true);
    await search.press('Tab');
    assert.equal(await rows.first().evaluate(row => document.activeElement === row), true);
    await rows.first().press('Enter');
    assert.equal(await page.locator('#field-label').inputValue(), 'Second');
    await search.fill('no match');
    assert.deepEqual(await names(), []);
    assert.match(await page.locator('#edit-edge-search-status').textContent(), /該当する関係がありません/);
    assert.equal(await page.locator('#edit-filter-selection').isVisible(), true);
    await search.fill('');
    assert.deepEqual(await names(), ['First', 'Second', 'Third']);
    await click('edit-close');
    assert.equal(await page.locator('#web-undo').isDisabled(), true);
    assert.equal(await download('web-download'), config);
    assert.equal(await download('web-view-download'), viewBefore);
    assert.match(await download('export'), /First/);
    await openEdges(); await search.fill('bob'); await rows.first().click();
    await page.locator('#field-label').fill('Edited');
    await search.fill('alice');
    assert.equal(await page.locator('#field-label').inputValue(), 'Edited');
    await click('edit-close'); await page.getByRole('button', { name: '戻る', exact: true }).click();
    assert.equal(await page.locator('#field-label').inputValue(), 'Edited');
    await click('edit-save'); await page.waitForFunction(() => !document.querySelector('#edit-save').disabled);
    await search.fill('bob');
    assert.deepEqual(await names(), ['Edited', 'Third']);
    await click('edit-close'); await click('web-undo'); await openEdges();
    assert.deepEqual(await names(), ['Second', 'Third']);
    await click('edit-close'); await click('web-redo'); await openEdges();
    assert.deepEqual(await names(), ['Edited', 'Third']);
    assert.deepEqual(network, []); assert.deepEqual(errors, []);
    console.log(JSON.stringify({
      browser: browser.version(), viewport: '320x670', offline: true, errors, network,
      checks: ['source and target partial name matches; case folding; clear; no results',
        'Chromium IME composition and commit, keyboard focus and row activation at 320 px',
        'byte-equal config and view downloads, history unaffected, SVG download',
        'draft protection and correct edit, Undo and Redo while retaining the filter']
    }, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
