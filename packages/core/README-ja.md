# 共通コア

[English](README.md)

VS Code拡張とWebホストで共有するデータ処理をまとめた非公開パッケージです。ファイル・ネットワーク・保存先・DOM・VS Codeの操作は行いません。依存はルートプロジェクトで既に導入する `jsonc-parser` 3.3.1のみです。

```js
const core = require('./packages/core'); // プロジェクトルートから利用する場合。
const result = core.parseConfig(text);
if (!result.issues.length) {
  const nodes = core.graph.layout(result.graph, result.graph.layout);
  const routes = core.graph.routes(nodes, result.graph.edges);
}
```

| 公開する名前 | 契約 |
| --- | --- |
| `parseConfig(text)` | JSONCを解析・検証。UTF-16の位置と長さを持つ `issues` を返し、成功時は元の `config`（変数の定義・参照式を含む）と、変数展開・正規化した `graph` も返す。 |
| `editConfig(text, operation)` | 編集後のJSONC `text`、`config`、必要なら `rename`、編集後の `index` を返す。対象外のコメントと整形を可能な範囲で保持する（項目の追加・削除では隣接範囲を整形することがある）。不正な操作・結果では例外を返す。 |
| `normalizeState(value, legacy = false)` | 表示データを検証してコピー。legacyモードは従来の移行規則を維持する。 |
| `parseState(text)` | 厳密なJSONの表示データを読み、先頭BOM、200,000文字の上限、各項目を検証。不正な入力は例外にする。 |
| `encodeState(value, legacy = false)` | 検証後、2スペースの字下げと末尾改行を持つJSON文字列へ変換。 |
| `LIMITS`、`VIEW_LIMITS` | 従来の設定上限と表示データの文字数上限。 |
| `graph` | 配置・経路・出力範囲・手動湾曲の計算。`routes(nodes, edges, edgeBends?, targets?)` に湾曲値を渡せる。`bendTargets` が対象を照合し、`reconcileBends` がGUIで確定した人物IDの変更へ追従する。 |

設定本体は version 1 で、`nodes`・`groups`・`edges` を使います。表示データは、手動湾曲なしで version 1、手動湾曲ありで version 2 を使います。項目の制約は [DATA_FORMAT.md](../../docs/DATA_FORMAT.md) を参照してください。ファイル選択・バイト列の読込と保存・文書の版・競合検知・Undo・エラーの表示は各ホストが担当します。

入口はCommonJSです。Web版は解析・編集・表示データのモジュールを `jsonc-parser` の公開ESM入口とともにバンドルします。[Web版の説明](../../apps/web/README-ja.md) を参照してください。`graph.js` は通常のscriptとしても読み込め、現在の共通UIは `globalThis.RelationsGraph` を使います。

ルートの `npm test` は、Node.js組み込みモジュール・`process`・`Buffer`・DOM・VS Code APIを持たないJavaScript実行環境で公開入口を検証します。従来の設定・編集・描画計算・保存の回帰テストも継続します。
