'use strict';
const { createWebHost } = require('../../packages/web-adapter/host');
const { supportsDirectSave, supportsViewSaveAs } = require('../../packages/web-adapter/file-access');
const { selectLocale, createTranslator } = require('../../packages/core/localization');
const preference = new URLSearchParams(window.location.search).get('lang');
const locale = preference === 'ja' || preference === 'en' ? preference : selectLocale(navigator.language);
const t = createTranslator(locale);
const sample = locale === 'ja' ? require('../../examples/characters.relations.jsonc') : require('../../examples/characters.en.relations.jsonc');
window.RelationsGraph = require('../../packages/core/graph');
require('../../packages/ui/editor');
require('../../packages/ui/main');

const $ = id => document.getElementById(id);
const directSave = supportsDirectSave(window);
const viewSaveAs = supportsViewSaveAs(window);
const host = createWebHost({ t, canTravel: () => !ui.hasPendingEdits(), confirmReplace: scope => scope === 'view'
  ? !host.hasViewEdits() || window.confirm(t("配置・倍率・表示状態に未保存の変更があります。表示データをダウンロード済みか確認してください。変更を破棄して表示データを読み込みますか？"))
  : !hasChanges() || window.confirm(t("このページには編集した設定・表示データ・入力があります。必要な内容を反映・保存またはダウンロード済みか確認してください。破棄して別の設定を開きますか？")) });
const ui = window.RelationsUi(host, { locale, t, onExportResult(result) {
  if (pageDisposed) return;
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-message').textContent = result.ok
    ? t("「{0}」のダウンロードを開始しました。ブラウザの保存先を確認してください。SVGは図の画像です。編集用の設定・表示データは別に保存してください。", result.fileName)
    : t("SVGをダウンロードできませんでした: {0} 設定・配置・入力は保持しています。", result.message);
} });
// Reuse the shared export control and renderer; keep three output purposes
// visible together without a second, divergent SVG implementation.
$('web-svg-actions').append($('export'));
$('export').textContent = t("SVGをダウンロード");
$('export').title = t("図全体をSVG画像として出力（設定・表示データの保存とは別）");
let pageDisposed = false;
function syncHistory() {
  if (pageDisposed) return;
  const state = host.getHistoryState(), pending = ui.hasPendingEdits();
  $('web-undo').disabled = !state.canUndo || pending;
  $('web-redo').disabled = !state.canRedo || pending;
  $('web-history-note').textContent = pending
    ? t("未反映の入力を保持しています。反映するか、編集画面で破棄を選んでから取り消し・やり直しできます。")
    : state.busy ? t("保存が終わるまで取り消し・やり直しを待ってください。")
      : t("取り消し {0} ／ やり直し {1}。ページ内の履歴です。{2}", state.undoCount, state.redoCount, state.limited ? t("上限に達した古い履歴は除外しました。") : '');
}
function travel(direction) {
  // Finish an active gesture, but do not turn viewport compensation or an
  // output-only capture into a new edit (which would discard Redo).
  if (!ui.hasPendingEdits() && !host.getHistoryState().busy) ui.finishInteraction();
  const result = host[direction]();
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-message').textContent = result.ok
    ? t("{0}ました。実ファイルは変更していません。必要な設定・表示データを保存してください。", direction === 'undo' ? t("取り消し") : t("やり直し"))
    : result.message;
  syncHistory(); syncLeaveWarning();
}
host.onHistoryState(() => queueMicrotask(syncHistory));
for (const [id, direction] of [['web-undo', 'undo'], ['web-redo', 'redo']]) $(id).addEventListener('click', () => travel(direction));
for (const type of ['input', 'change', 'click', 'submit']) $('config-editor').addEventListener(type, () => queueMicrotask(syncHistory));
document.addEventListener('keydown', event => {
  // Text controls keep their browser-native text Undo, including IME input.
  if (event.defaultPrevented || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)
    || event.target.closest('input, textarea, select, [contenteditable]')) return;
  const key = event.key.toLowerCase();
  if (key === 'z' || (key === 'y' && !event.shiftKey)) {
    event.preventDefault(); travel(key === 'y' || event.shiftKey ? 'redo' : 'undo');
  }
});
syncHistory();
function hasChanges() { return host.hasEdits() || host.hasViewEdits() || ui.hasPendingEdits() || host.getSaveState().saving; }
function warnOnLeave(event) { if (hasChanges()) { event.preventDefault(); event.returnValue = ''; } }
function syncLeaveWarning() {
  window.removeEventListener('beforeunload', warnOnLeave);
  if (hasChanges()) window.addEventListener('beforeunload', warnOnLeave);
}
host.onConfig(message => { $('web-download').disabled = $('web-view-download').disabled = !message.config; syncLeaveWarning(); });
function syncSave() {
  const state = host.getSaveState();
  $('web-direct-open').hidden = $('web-save').hidden = !directSave;
  $('web-save').disabled = !state.available || state.saving;
  $('web-save').textContent = state.saving ? t("設定を保存中…") : t("設定を保存");
  for (const id of ['web-open', 'web-direct-open', 'web-sample', 'web-open-view', 'web-direct-view-open']) $(id).disabled = state.saving;
  $('web-save-note').textContent = state.blocked
    ? t("直接保存を停止しています。編集結果をダウンロードして退避し、元ファイルを確認して開き直してください。")
    : state.available ? t("「設定を保存」は開いた元ファイルを更新します。「設定をダウンロード」は編集結果のコピーを出力します。")
      : directSave ? t("元ファイルを更新するには「直接保存用に開く」を使ってください。通常の読込・ドロップ・サンプルではダウンロードを使えます。")
        : t("この環境では直接保存を利用できません。「設定をダウンロード」で編集結果を保存できます。");
  const view = host.getViewSaveState(), loaded = !!view.fileName;
  $('web-direct-view-open').hidden = $('web-view-save').hidden = !directSave;
  $('web-view-save-as').hidden = !viewSaveAs;
  $('web-open-view').disabled = $('web-direct-view-open').disabled = !loaded || state.saving;
  $('web-view-save').disabled = !view.available || state.saving;
  $('web-view-save').textContent = view.saving ? t("表示データを保存中…") : t("表示データを保存");
  $('web-view-save-as').disabled = !loaded || state.saving;
  $('web-view-status').textContent = loaded ? t("表示データ: {0} — {1}", view.fileName, view.dirty ? t("未保存の変更あり") : view.hasFile ? t("読込・保存時から変更なし") : t("まだファイルへ保存していません")) : '';
  $('web-view-note').textContent = view.blocked
    ? t("表示データの直接保存を停止しています。表示データをダウンロードして退避し、保存先を確認して開き直してください。設定本体の保存状態は別です。")
    : view.available ? t("「表示データを保存」は選択済みの表示データだけを更新します。設定本体は別に保存してください。")
      : directSave || viewSaveAs ? t("表示データはダウンロードできます。既存ファイルは直接保存用に開き、新規保存先には同名の空ファイルを選びます。設定の隣のファイルを自動探索しません。")
        : t("表示データはダウンロードで保存できます。設定本体と対応する名前で一緒に保管してください。");
  syncLeaveWarning();
}
host.onSaveState(syncSave); syncSave();
for (const type of ['input', 'change', 'click']) $('config-editor').addEventListener(type, syncLeaveWarning);
function opened(result) {
  if (result.ok) {
    $('web-file').textContent = result.fileName + (result.viewName ? ` + ${result.viewName}` : '');
    $('web-open-view').disabled = false;
    $('web-message').textContent = ''; $('web-message').classList.remove('danger');
    syncLeaveWarning();
  } else if (result.message) $('web-message').textContent = result.message;
}
async function open(files) { opened(await host.openFiles(files)); }
function sampleFile() {
  return new File([sample], locale === 'ja' ? 'characters.relations.jsonc' : 'characters.en.relations.jsonc', { type: 'application/json' });
}
$('web-open').addEventListener('click', () => $('web-files').click());
$('web-direct-open').addEventListener('click', async () => {
  if (host.getSaveState().saving) return;
  $('web-direct-open').disabled = true;
  try {
    const [handle] = await window.showOpenFilePicker({ multiple: false,
      types: [{ description: t("相関図の設定（JSONC / JSON）"), accept: { 'application/json': ['.jsonc', '.json'] } }] });
    if (handle) opened(await host.openHandle(handle));
  } catch (error) {
    if (error.name !== 'AbortError') $('web-message').textContent = t("直接保存用に開けませんでした。「設定を開く」で読み込んでダウンロード方式を使えます。現在の編集内容は保持しています。");
  } finally { syncSave(); }
});
$('web-open-view').addEventListener('click', () => $('web-view').click());
$('web-direct-view-open').addEventListener('click', async () => {
  if (host.getSaveState().saving) return;
  $('web-direct-view-open').disabled = true;
  try {
    const [handle] = await window.showOpenFilePicker({ multiple: false,
      types: [{ description: t("相関図の表示データ（.view.json）"), accept: { 'application/json': ['.json'] } }] });
    if (handle) opened(await host.openViewHandle(handle));
  } catch (error) {
    if (error.name !== 'AbortError') $('web-message').textContent = t("表示データを直接保存用に開けませんでした。現在の設定・配置・入力は保持しています。ダウンロードでも退避できます。");
  } finally { syncSave(); }
});
function viewResult(result) {
  if (result.status === 'cancelled') { syncSave(); return; }
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-message').textContent = result.ok
    ? t("「{0}」を保存し、内容を確認しました。{1} 設定本体と未反映の入力は別に扱います。", result.fileName, result.dirty ? t("保存中の新しい表示変更は未保存です。") : '')
    : t("{0} 設定・配置・入力はこのページに残っています。「表示データをダウンロード」で退避できます。", result.message || t("表示データを保存できませんでした。"));
  syncSave();
}
$('web-view-save').addEventListener('click', async () => {
  const captured = ui.captureView();
  viewResult(captured?.ok === false ? captured : await host.saveView());
});
$('web-view-save-as').addEventListener('click', async () => {
  const captured = ui.captureView();
  if (captured?.ok === false) { viewResult(captured); return; }
  viewResult(await host.saveViewAs(suggestedName => window.showSaveFilePicker({ suggestedName,
    types: [{ description: t("相関図の表示データ（.view.json）"), accept: { 'application/json': ['.json'] } }] })));
});
$('web-view-download').addEventListener('click', async () => {
  const captured = ui.captureView();
  const result = captured?.ok === false ? captured : await host.downloadView();
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-message').textContent = result.ok
    ? t("「{0}」のダウンロードを開始しました。保存先を確認してください。設定本体・未反映の入力は含めません。", result.fileName)
    : t("表示データをダウンロードできませんでした: {0} 配置・設定・入力は保持しています。", result.message);
  syncLeaveWarning();
});
$('web-save').addEventListener('click', async () => {
  const result = await host.saveConfig();
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-message').textContent = result.ok
    ? t("「{0}」を保存し、内容を確認しました。{1}{2}", result.fileName, result.dirty ? t("保存中に反映された新しい編集は未保存です。") : '', ui.hasPendingEdits() ? t("未反映のフォーム入力は保存していません。") : '')
    : t("{0} 編集内容はこのページに残っています。「設定をダウンロード」で退避できます。", result.message || t("保存できませんでした。"));
  syncSave();
});
$('web-download').addEventListener('click', async () => {
  if (ui.hasPendingEdits()) { $('web-message').textContent = t("編集画面の入力を反映してからダウンロードしてください。"); return; }
  $('web-download').disabled = true;
  const result = await host.downloadConfig();
  $('web-message').classList.toggle('danger', !result.ok);
  $('web-download').disabled = false;
  $('web-message').textContent = result.ok ? t("「{0}」のダウンロードを開始しました。ブラウザの保存先を確認してください。", result.fileName) : t("ダウンロードできませんでした: {0} 編集内容はこのページに残っています。もう一度試してください。", result.message);
});
for (const id of ['web-files', 'web-view']) $(id).addEventListener('change', event => {
  const files = Array.from(event.target.files);
  event.target.value = ''; // Choosing the same file again rereads its current bytes.
  if (files.length) void open(files);
});
$('web-sample').addEventListener('click', () => void open([sampleFile()]));
document.addEventListener('dragover', event => {
  if (Array.from(event.dataTransfer?.types || []).includes('Files')) {
    event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; document.body.classList.add('file-drop');
  }
});
document.addEventListener('dragleave', event => { if (!event.relatedTarget) document.body.classList.remove('file-drop'); });
document.addEventListener('drop', event => {
  document.body.classList.remove('file-drop');
  const files = Array.from(event.dataTransfer?.files || []);
  if (files.length) { event.preventDefault(); void open(files); }
});
// Closing the page releases the only in-memory document. Nothing is persisted.
window.addEventListener('pagehide', event => { if (!event.persisted) { pageDisposed = true; host.dispose(); } });
void open([sampleFile()]);
