'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { buildWeb } = require('../scripts/build-web');
const { parseConfig, graph: { bendTargets } } = require('../packages/core');

const name = 'variables.relations.jsonc';
const data = {
  variables: { '作品名': '星の街', '主人公': '遥', crew: '仲間', accent: '#55b8ad', link: '協力' },
  title: 'var(作品名)',
  groups: [{ id: 'crew', label: 'var(crew)', color: 'var(accent)' }],
  nodes: [{ id: 'a', label: 'var(主人公)', groups: ['crew'], x: 0, y: 0 }, { id: 'b', label: '凛', x: 600, y: 0 }],
  edges: [{ from: 'a', to: 'b', label: 'var(link)', color: 'var(accent)', shape: 'curved' }]
};
const config = '{\n  // JSONC comment\n' + JSON.stringify(data, null, 2).slice(2);
const key = bendTargets(parseConfig(config).graph.edges).get(0).key;
const view = JSON.stringify({ version: 2, edgeBends: { [key]: 200 } });
const file = (fileName, text) => ({ name: fileName, mimeType: 'application/json', buffer: Buffer.from(text) });

async function run(browser, output) {
  const page = await browser.newPage({ offline: true, viewport: { width: 1180, height: 840 } });
  const errors = [], network = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
  page.on('dialog', dialog => dialog.accept());

  const select = (source, display) => page.locator('#web-files').setInputFiles([
    file(name, source), file(name + '.view.json', display)
  ]);
  const ready = async () => {
    await page.waitForFunction(() => document.querySelector('#title').textContent === '星の街' && document.querySelector('.edge-line'));
  };
  async function download(id) {
    const wait = page.waitForEvent('download');
    await page.locator('#' + id).click();
    const saved = await wait;
    return { name: saved.suggestedFilename(), text: await fs.readFile(await saved.path(), 'utf8') };
  }

  await page.goto(pathToFileURL(path.join(output, 'index.html')).href + '?lang=ja');
  await select(config, '{"version":1}');
  await ready();
  const line = page.locator('.edge-line');
  const automatic = await line.getAttribute('d');
  assert.equal(JSON.parse((await download('web-view-download')).text).version, 1);
  await select(config, view);
  await page.waitForFunction(previous => document.querySelector('.edge-line')?.getAttribute('d') !== previous, automatic);
  const bent = await line.getAttribute('d');

  await page.locator('#edit-config').click();
  assert.equal(await page.locator('#field-title').inputValue(), 'var(作品名)');
  await page.locator('[data-kind="nodes"]').click();
  assert.match(await page.locator('#edit-list').innerText(), /遥/);
  assert.match(await page.locator('.membership-option').innerText(), /仲間/);
  assert.equal(await page.locator('#field-label').inputValue(), 'var(主人公)');
  await page.locator('[data-kind="edges"]').click();
  await page.locator('#edit-edge-search').fill('遥');
  assert.equal(await page.locator('#edit-list .edit-item').count(), 1);
  assert.match(await page.locator('#edit-list .edit-item').innerText(), /協力[\s\S]*遥 → 凛/);
  assert.match(await page.locator('#field-from').innerText(), /遥/);
  assert.equal(await page.locator('#field-color').inputValue(), 'var(accent)');

  await page.locator('#field-color').fill('var(undefined_color)');
  await page.locator('#edit-save').click();
  await page.waitForFunction(() => document.querySelector('#edit-message.is-error')?.textContent.includes('undefined_color'));
  assert.equal(await page.locator('#field-color').inputValue(), 'var(undefined_color)');
  assert.equal(await line.getAttribute('d'), bent);
  await page.locator('#field-color').fill('var(accent)');
  await page.locator('#field-label').fill('協力');
  await page.locator('#edit-save').click();
  await page.waitForFunction(() => document.querySelector('#edit-message').textContent.includes('相関図に反映しました'));
  await page.locator('#edit-close').click();
  assert.equal(await line.getAttribute('d'), bent);
  const changed = await download('web-download');
  assert.equal(changed.name, name);
  assert.equal(parseConfig(changed.text).config.edges[0].label, '協力');
  assert.equal(parseConfig(changed.text).config.edges[0].color, 'var(accent)');
  await page.locator('#web-undo').click();
  const restored = await download('web-download');
  assert.equal(restored.text, config);
  assert.equal(await line.getAttribute('d'), bent);
  await page.locator('#web-redo').click();

  const savedView = await download('web-view-download');
  assert.equal(savedView.name, name + '.view.json');
  assert.equal(JSON.parse(savedView.text).edgeBends[key], 200);
  await page.reload();
  await select(changed.text, savedView.text);
  await ready();
  assert.equal(await line.getAttribute('d'), bent);
  assert.equal(parseConfig((await download('web-download')).text).config.title, 'var(作品名)');
  assert.deepEqual(errors, []);
  assert.deepEqual(network, []);
  console.log(JSON.stringify({ browser: browser.version(), offline: true, errors, network,
    checks: ['resolved chart and GUI search, raw form and validation', 'JSONC download, Undo/Redo and reopening',
      'literal/reference equivalence in version 1 and version 2 views'] }, null, 2));
  await page.close();
}

module.exports = { name, data, config, view };

if (require.main === module) (async () => {
  const output = process.env.CRC_WEB_DIR || await buildWeb(await fs.mkdtemp(path.join(os.tmpdir(), 'crc-config-variables-web-')));
  const browser = await chromium.launch({ executablePath: process.env.CRC_BROWSER_EXECUTABLE || undefined });
  try { await run(browser, output); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
