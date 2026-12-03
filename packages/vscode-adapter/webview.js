'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const uiMarkup = fs.readFileSync(path.join(__dirname, '..', 'ui', 'ui.html'), 'utf8');
function escapeAttribute(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function getHtml(webview, extensionUri, Uri, locale = 'ja') {
  const nonce = crypto.randomBytes(18).toString('base64');
  const resource = (folder, name) => escapeAttribute(webview.asWebviewUri(Uri.joinPath(extensionUri, 'packages', folder, name)).toString());
  const graph = resource('core', 'graph.js');
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src ${webview.cspSource}; img-src ${webview.cspSource} data:; font-src ${webview.cspSource};`;
  return `<!DOCTYPE html>
<html lang="${locale === 'en' ? 'en' : 'ja'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="Content-Security-Policy" content="${escapeAttribute(csp)}">
<link rel="stylesheet" href="${resource('ui', 'style.css')}"><link rel="stylesheet" href="${resource('vscode-adapter', 'vscode-theme.css')}"><title>Character Relationship Chart</title></head>
<body>
${uiMarkup}
<script nonce="${nonce}" src="${graph}"></script><script nonce="${nonce}" src="${resource('core', 'localization.js')}"></script><script nonce="${nonce}" src="${resource('ui', 'editor.js')}"></script><script nonce="${nonce}" src="${resource('ui', 'main.js')}"></script>
<script nonce="${nonce}" src="${resource('vscode-adapter', 'vscode-host.js')}"></script><script nonce="${nonce}" src="${resource('vscode-adapter', 'vscode-bootstrap.js')}"></script>
</body></html>`;
}
module.exports = { getHtml };
