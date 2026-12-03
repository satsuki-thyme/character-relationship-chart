'use strict';
const { japanese } = require('./localization');
const { BEND_LIMIT } = require('./graph');
const bendKey = /^(?:e|s)-[0-9a-f]{16}$/;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const object = o => o && typeof o === 'object' && !Array.isArray(o);
function normalizeState(input, legacy = false, t = japanese) {
  if (!object(input)) throw new Error(t("表示データはJSONオブジェクトにしてください。"));
  if (!legacy) {
    if (![1, 2].includes(input.version)) throw new Error(t("表示データの version は 1 または 2 にしてください。"));
    const fields = ['version', 'layout', 'configLayout', 'positions', 'camera', 'ui'];
    if (input.version === 2) fields.push('edgeBends');
    for (const key of Object.keys(input)) if (!fields.includes(key)) throw new Error(t("表示データに未対応の項目「{0}」があります。", key));
  }
  const out = { version: 1, positions: Object.create(null) };
  for (const key of ['layout', 'configLayout']) if (input[key] !== undefined) {
    if (!['auto', 'circle'].includes(input[key])) throw new Error(t("{0} は auto / circle を指定してください。", key));
    out[key] = input[key];
  }
  if (input.positions !== undefined) {
    if (!object(input.positions) || Object.keys(input.positions).length > 200) throw new Error(t("positions は200個以内の位置の一覧にしてください。"));
    for (const id of Object.keys(input.positions).sort()) {
      const p = input.positions[id];
      if (!id.trim() || id.length > 100 || !object(p) || !Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.x) > 20000 || Math.abs(p.y) > 20000 || typeof p.source !== 'string' || p.source.length > 100) throw new Error(t("人物「{0}」の保存座標が不正です。", id));
      if (!legacy && Object.keys(p).some(k => !['x', 'y', 'source'].includes(k))) throw new Error(t("人物「{0}」の座標に未対応の項目があります。", id));
      out.positions[id] = { x: p.x, y: p.y, source: p.source };
    }
  }
  if (input.camera !== undefined) {
    const c = input.camera;
    if (!object(c) || !['x', 'y', 'scale'].every(k => Number.isFinite(c[k])) || c.scale < .01 || c.scale > 4 || Math.abs(c.x) > 1000000 || Math.abs(c.y) > 1000000) throw new Error(t("表示位置・倍率が不正です。"));
    if (!legacy && Object.keys(c).some(k => !['x', 'y', 'scale', 'width', 'height'].includes(k))) throw new Error(t("表示位置・倍率に未対応の項目があります。"));
    out.camera = { x: c.x, y: c.y, scale: c.scale };
    if (c.width !== undefined || c.height !== undefined) {
      if (!Number.isFinite(c.width) || !Number.isFinite(c.height) || c.width <= 0 || c.height <= 0 || c.width > 100000 || c.height > 100000) throw new Error(t("保存時の画面サイズが不正です。"));
      out.camera.width = c.width; out.camera.height = c.height;
    }
  }
  if (input.ui !== undefined) {
    if (!object(input.ui)) throw new Error(t("ui はオブジェクトにしてください。"));
    out.ui = {};
    for (const key of ['details', 'focus']) if (own(input.ui, key)) {
      if (typeof input.ui[key] !== 'boolean') throw new Error(t("ui.{0} は true / false を指定してください。", key));
      out.ui[key] = input.ui[key];
    }
    if (!legacy && Object.keys(input.ui).some(k => !['details', 'focus'].includes(k))) throw new Error(t("ui に未対応の項目があります。"));
  }
  if (!legacy && input.version === 2) {
    if (!object(input.edgeBends)) throw new Error(t("手動の湾曲は edgeBends に指定してください。"));
    const keys = Object.keys(input.edgeBends).sort();
    if (!keys.length || keys.length > 1000) throw new Error(t("edgeBends は1〜1,000個の湾曲を指定してください。"));
    out.version = 2;
    out.edgeBends = {};
    for (const key of keys) {
      const value = input.edgeBends[key];
      if (!bendKey.test(key) || !Number.isFinite(value) || Math.abs(value) > BEND_LIMIT) throw new Error(t("関係線の保存された湾曲が不正です。"));
      out.edgeBends[key] = value;
    }
  }
  return out;
}
function encodeState(value, legacy = false, t = japanese) { return JSON.stringify(normalizeState(value, legacy, t), null, 2) + '\n'; }
const VIEW_LIMITS = { text: 200000 };
function parseState(text, t = japanese) {
  if (typeof text !== 'string') throw new TypeError(t("表示データにはJSON文字列を指定してください。"));
  if (text.length > VIEW_LIMITS.text) throw new Error(t("表示データが大きすぎます。200,000文字以内にしてください。"));
  return normalizeState(JSON.parse(text.replace(/^\uFEFF/, '')), false, t);
}
module.exports = { normalizeState, encodeState, parseState, VIEW_LIMITS };
