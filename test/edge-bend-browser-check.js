'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const { buildWeb } = require('../scripts/build-web');

const fileName = 'bend-fixture.jsonc';
const data = {
  title: '湾曲の検証',
  nodes: [
    { id: 'a', label: '左上', x: 0, y: 0 }, { id: 'b', label: '右上', x: 620, y: 0 },
    { id: 'c', label: '左下', x: 0, y: 340 }, { id: 'd', label: '右下', x: 620, y: 340 },
    { id: 'e', label: '自己', x: 320, y: 630 }
  ],
  edges: [
    { from: 'a', to: 'b', label: '湾曲', arrow: 'both', style: 'dashed' },
    { from: 'b', to: 'd', shape: 'straight', arrow: 'none' },
    { from: 'c', to: 'd', setId: 'pair', shape: 'curved', label: '並行線1' },
    { from: 'd', to: 'c', setId: 'pair', label: '並行線2', style: 'dotted' },
    { from: 'e', to: 'e', label: '自己関係' }
  ]
};
const config = '{ // コメントを保持\n' + JSON.stringify(data, null, 2).slice(1);
const lineSelector = index => `.edge[data-edge="${index}"] .edge-line`;
const inputs = bytes => [
  { name: fileName, mimeType: 'application/json', buffer: Buffer.from(config) },
  { name: fileName + '.view.json', mimeType: 'application/json', buffer: bytes }
];

async function hitPoint(page, index) {
  return page.locator(lineSelector(index)).evaluate((line, index) => {
    const length = line.getTotalLength();
    for (const ratio of [.25, .75, .35, .65, .45, .55, .15, .85]) {
      const point = line.getPointAtLength(length * ratio).matrixTransform(line.getScreenCTM());
      if (document.elementFromPoint(point.x, point.y)?.closest('.edge')?.dataset.edge === String(index)) {
        return { x: point.x, y: point.y };
      }
    }
    throw new Error('No visible hit point for edge ' + index);
  }, index);
}
async function move(page, index, dx, dy, cancel) {
  const point = await hitPoint(page, index);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + dx, point.y + dy, { steps: 6 });
  if (cancel) await cancel();
  await page.mouse.up();
}
async function download(page, id) {
  const wait = page.waitForEvent('download');
  await page.locator('#' + id).click();
  const file = await wait;
  return { name: file.suggestedFilename(), bytes: await fs.readFile(await file.path()) };
}
async function run(browser, output) {
  const page = await browser.newPage({ viewport: { width: 1180, height: 840 }, offline: true });
  const errors = [], network = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
  page.on('dialog', dialog => dialog.accept());
  await page.goto(pathToFileURL(path.join(output, 'index.html')).href + '?lang=ja');
  const open = async view => {
    await page.locator('#web-files').setInputFiles(inputs(view));
    await page.waitForFunction(() => document.querySelector('#web-file').textContent === 'bend-fixture.jsonc + bend-fixture.jsonc.view.json' &&
      document.querySelector('#web-files').files.length === 0 && document.querySelectorAll('.edge-line').length === 5);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  const paths = () => page.locator('.edge-line').evaluateAll(lines => lines.map(line => line.getAttribute('d')));
  const view = async () => JSON.parse((await download(page, 'web-view-download')).bytes);
  const undo = page.locator('#web-undo'), redo = page.locator('#web-redo');
  await open(Buffer.from('{"version":1}'));
  const before = await paths();
  assert.equal((await view()).version, 1);
  await move(page, 0, 0, -45, async () => {
    assert.notEqual((await paths())[0], before[0]);
    assert.ok(await undo.isDisabled());
    await page.keyboard.press('Escape');
    assert.deepEqual(await paths(), before);
  });
  assert.ok(await undo.isDisabled());
  await move(page, 0, 0, -120);
  const afterSingle = await paths();
  assert.notEqual(afterSingle[0], before[0]);
  assert.deepEqual(afterSingle.slice(1), before.slice(1));
  assert.equal(Object.keys((await view()).edgeBends).length, 1);
  await undo.click();
  assert.deepEqual(await paths(), before);
  assert.ok(await undo.isDisabled());
  await redo.click();
  assert.deepEqual(await paths(), afterSingle);

  await move(page, 1, -40, 0);
  assert.deepEqual(await paths(), afterSingle);
  await move(page, 2, 0, 45);
  const afterSet = await paths();
  assert.notEqual(afterSet[2], before[2]);
  assert.notEqual(afterSet[3], before[3]);
  assert.equal(afterSet[1], before[1]);
  assert.equal(Object.keys((await view()).edgeBends).length, 2);
  await move(page, 4, 0, -45);
  const afterLoop = await paths();
  assert.notEqual(afterLoop[4], before[4]);
  const saved = await download(page, 'web-view-download');
  assert.equal(saved.name, fileName + '.view.json');
  assert.equal(JSON.parse(saved.bytes).version, 2);
  assert.equal(Object.keys(JSON.parse(saved.bytes).edgeBends).length, 3);
  assert.equal((await download(page, 'web-download')).bytes.toString('utf8'), config);

  const svg = await download(page, 'export');
  assert.equal(svg.name, 'bend-fixture.svg');
  const rendered = await page.evaluate(text => {
    const root = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    if (root.localName !== 'svg') throw new Error(root.textContent);
    const box = root.getAttribute('viewBox').split(' ').map(Number);
    const copy = document.importNode(root, true);
    copy.style.cssText = 'position:fixed;visibility:hidden';
    document.body.append(copy);
    try {
      const lines = Array.from(copy.children).filter(child => child.localName === 'g')[0].querySelectorAll('path');
      return Array.from(lines, line => {
        const b = line.getBBox();
        const inView = b.x >= box[0] && b.y >= box[1] && b.x + b.width <= box[0] + box[2] && b.y + b.height <= box[1] + box[3];
        return { path: line.getAttribute('d'), inView, arrow: line.getAttribute('marker-end'),
          start: line.getAttribute('marker-start'), dash: line.getAttribute('stroke-dasharray') };
      });
    } finally { copy.remove(); }
  }, svg.bytes.toString('utf8'));
  assert.deepEqual(rendered.map(line => line.path), afterLoop);
  assert.ok(rendered.every(line => line.inView));
  assert.ok(rendered[0].arrow && rendered[0].start && rendered[0].dash);
  assert.equal(rendered[1].arrow, null);
  assert.ok(rendered[3].arrow && rendered[3].dash);

  await page.reload();
  await open(saved.bytes);
  assert.deepEqual(await paths(), afterLoop);
  assert.ok(await undo.isDisabled());
  await page.locator('#fit').click();
  await page.locator('[data-edge="0"].edge-label-group').click();
  assert.equal(await page.locator('.edge[data-edge="0"]').getAttribute('aria-pressed'), 'true');
  await page.locator('#reset-edge-bend').click();
  assert.equal((await paths())[0], before[0]);
  assert.deepEqual((await paths()).slice(1), afterLoop.slice(1));
  await undo.click();
  assert.deepEqual(await paths(), afterLoop);
  const camera = page.locator('#viewport');
  const canvas = await page.locator('#canvas').boundingBox();
  const blank = { x: canvas.x + 15, y: canvas.y + 15 };
  const oldTransform = await camera.getAttribute('transform');
  await page.mouse.move(blank.x, blank.y); await page.mouse.down();
  await page.mouse.move(blank.x + 50, blank.y + 25, { steps: 5 }); await page.mouse.up();
  assert.notEqual(await camera.getAttribute('transform'), oldTransform);
  assert.deepEqual(await paths(), afterLoop);
  await page.locator('#close-details').click();
  await page.setViewportSize({ width: 390, height: 780 });
  await page.locator('#fit').click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const narrowPoint = await hitPoint(page, 0);
  await page.mouse.click(narrowPoint.x, narrowPoint.y);
  assert.equal(await page.locator('.edge[data-edge="0"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []);
  assert.deepEqual(network, []);
  console.log(JSON.stringify({ browser: browser.version(), offline: true, svg: rendered.length,
    checks: ['v1 open', 'pointer preview and Esc', 'one Undo/Redo', 'straight, parallel, loop', 'v2 download and reopen',
      'JSONC bytes, arrows, dash and SVG bounds', 'label selection, reset, pan and narrow line selection'], errors, network }, null, 2));
}

module.exports = { config };

if (require.main === module) (async () => {
  const output = process.env.CRC_WEB_DIR || await buildWeb(await fs.mkdtemp(path.join(os.tmpdir(), 'crc-edge-bend-web-')));
  const browser = await chromium.launch({
    executablePath: process.env.CRC_BROWSER_EXECUTABLE || undefined,
    args: process.env.CRC_BROWSER_ARGS ? JSON.parse(process.env.CRC_BROWSER_ARGS) : []
  });
  try { await run(browser, output); }
  finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
