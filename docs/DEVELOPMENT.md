# 開発ガイド

## 設定ファイルの変数の検証

`npm run check`、`npm test`、`npm run test:web` と `node test/config-variables-browser-check.js` を実行します。実ブラウザ試験の `CRC_WEB_DIR` には展開した Web ZIP を指定できます。実Extension Hostでも、変数を含む設定のSchema・GUI・保存と表示データの再読込を確認します。[検証結果](../TESTING.md)

## 関係線の湾曲調整の検証

`npm run check`、`npm test`、`npm run test:web` に加え、`node test/edge-bend-browser-check.js` を実行します。実ブラウザ試験は `CRC_WEB_DIR` で展開した製品 ZIP を指定できます。Windows の実 Extension Host でも、隔離プロファイルに対象 VSIX を導入した状態で関係線の操作、自動保存、閉じて開き直したときの復元、SVG 保存を確認します。設定・表示データの競合保護も既存のブラウザ試験で確認します。 [検証結果](../TESTING.md)

## 起動・検証

Node.js 22以降、npm、デスクトップ版VS Code 1.85以降を使います。クローン／ZIP展開先の `package.json` があるディレクトリで実行します。

```sh
npm ci
npm run check
npm test
npm run package
```

VS Code版はJavaScriptを直接実行し、`npm run package` は公式 `@vscode/vsce` 4.0.0で `character-relationship-chart.vsix` を生成します。実行時依存は `jsonc-parser` 3.3.1のみでVSIXに同梱します。Web版は `npm run build:web` で `dist/web/` へ生成します。開発用のesbuild 0.28.2を追加し、既存の依存の版数は維持しています。

VS Codeでプロジェクトフォルダを開いてF5を押すと、`.vscode/launch.json` の「Launch Character Relationship Chart」でExtension Development Hostが開きます。そこでサンプルを作るか `examples/characters.relations.jsonc` を開いて「相関図を表示」を実行します。

## 構成

| パス | 責務・依存 |
| --- | --- |
| `packages/core/` | 共通のJSONC、表示データ、配置・経路計算。入口は `index.js`。[coreの契約](../packages/core/README-ja.md) |
| `packages/ui/` | 共通HTML・CSS、SVG描画・操作・エディター。注入されたホストとDOMに依存 |
| `packages/vscode-adapter/` | VS Codeコマンド・文書・診断、ファイル保存・監視、Webviewとテーマ |
| `packages/web-adapter/` | ファイル読込・保存・ダウンロード、競合保護、メモリー上のUndo/Redo |
| `apps/vscode-extension/extension.js` | ルートmanifestが指定するVS Code起動入口。F5もルートを使う |
| `apps/web/`・`scripts/build-web.js` | Web起動と配布資料、共有HTMLの組み込み・ブラウザ向けバンドル |
| `schema/`・`examples/`・`test/` | JSON Schema、公開サンプル、試験 |

外部CDN、Webサーバー、クラウドDB、環境変数、固定のPCパスは実行時に不要です。テストにある `/work/` などのパスは模擬ファイルシステム用です。

## 識別子

| 用途 | 値 |
| --- | --- |
| 表示名 | `Character Relationship Chart` |
| publisher / name | `local` / `character-relationship-chart` |
| 拡張機能ID | `local.character-relationship-chart` |
| コマンド | `characterRelationshipChart.open`、`characterRelationshipChart.createSample`、`characterRelationshipChart.migrateLegacy` |
| 相関図Webviewの型 | `characterRelationshipChart.preview.v2` |
| 内部移行用Webviewの型 | `characterRelationshipChart.preview` |
| 診断コレクション | `character-relationship-chart` |

初回公開版0.1.0では公開名称に合わせて拡張ID・コマンド・Webview・診断名を変更しました。旧IDのエイリアスは登録しません。manifestのコマンド／メニュー／activationEventsと、`packages/vscode-adapter/extension.js` の登録先を一致させてください。

拡張IDが異なる版は内部保存領域を共有しません。旧版の配置は旧ID側で `.view.json` へ保存してから切り替えます。設定と表示ファイルの仕様は変更していません。キーバインドを変更し、相関図タブを開き直す手順は [README](../README-ja.md#拡張機能の識別子と旧版からの切り替え) にあります。内部保存領域の扱いは [VS CodeのExtensionContext](https://code.visualstudio.com/api/references/vscode-api#ExtensionContext) を参照してください。

`local` は手動VSIX配布用のpublisherです。Marketplace公開には実在するpublisherの登録が必要です。その際もpublisher変更による拡張IDの切り替えを案内してください。現在のVSIX作成・手動インストールにトークンは不要です。

## Web版への転用・第4段階（当時の記録）

契約・起動順・現在の構成・次の段階は [architecture.md](architecture.md) を正本とします。`packages/core/` と既存UIを使うWeb版で、共通GUI編集と設定ダウンロードに対応しました。元ファイルへの直接上書き・表示データ保存・独自Undo・外部競合管理・永続保存・全面的なパッケージ分割は行っていません。

`npm test` は計80件です。従来の66件にWebホスト14件を加え、読込・検証・順序制御・解放に加えて、共通編集・参照追従・コメント保持・再読込・ダウンロード生成失敗・入力保護を確認します。共通コアと、模擬VS Codeの保存・競合・編集・SVG出力の検証を維持しています。

Web版は `editConfig` を共通coreへ委譲します。`persistEdits: false` で共有エディターの案内を切り替え、ダウンロードは保持中の文字列から生成します。詳しい契約と入力保護は設計書を参照してください。依存・lockfileは第3段階から変更していません。

Web版の作成と操作は次のとおりです。

```sh
npm run build:web
# dist/web/index.html をブラウザで開く
```

ビルドは [esbuildのJavaScript API](https://esbuild.github.io/api/#build) を使います。jsonc-parserのUMD入口は内部のrequireを静的に解決できないため、`mainFields: ['module', 'main']` で公開ESM入口を選びます。共有HTMLと実コードを束ね、配布物から直接起動して検証します。

jsdomを下記の方法で用意した環境では `npm run test:web` で配布物を一時ディレクトリへ生成して10件のDOM検証を行えます。`node --test test/ui-dom-check.js test/web-dom-check.js` ではVS Code版12件と合わせて22件です。別フォルダーに導入した場合は、その `node_modules` を `NODE_PATH` に指定します。

実ブラウザの検証は、プロジェクト外にPlaywrightと対応するChromiumを用意して `node test/web-browser-check.js` を実行します。必要な場合だけ `CRC_BROWSER_EXECUTABLE`、JSON配列の `CRC_BROWSER_ARGS`、画像出力先の `CRC_CAPTURE_DIR` を指定します。この検証はオフラインのfile URLから起動し、ポインター操作、GUI編集・ID変更、ファイル生成失敗、実際のダウンロードと再読込、狭い編集画面、CSPを確認します。これらの検証用依存はVSIX・Web配布物に含めません。

DOMの追加検査はjsdom 26.1.0を検証時だけ用意して実行できます。manifest/lockfileや実行時依存には追加していません。

```sh
npm install --no-save --package-lock=false --ignore-scripts jsdom@26.1.0
node --test test/ui-dom-check.js
```

12件でUI描画・編集、VS Code APIなしのホスト注入、保存失敗時の入力保持、古い版の拒否、応答と新しい通知の前後関係、不正データ、SVG生成を確認します。クリックとドラッグの区別、ドラッグでの詳細・選択維持、キャンセル、配置保存・再読込、全エッジより前のラベルとSVGの描画順も確認します。画面サイズ・描画タイミング・ダイアログを一部模擬するため、見た目や実機動作の検証とは別です。検証用依存を除いて配布する際は `npm ci` で通常の依存構成に戻します。

ブラウザで操作するためのローカル検証画面も用意しています。

```sh
node test/preview.js
```

- `http://127.0.0.1:8765/vscode`: 本番UI・アダプター・起動処理と、模擬VS Code APIを接続。
- `http://127.0.0.1:8765/standalone`: 同じUIへ検証専用ホストを注入。VS Code API・アダプターは読み込まない。

両画面とも公開サンプルとメモリー上の一時ファイルだけを使います。検証用ボタンで外部変更・不正な設定・保存失敗を発生させられます。ブラウザ版製品や実際のExtension Hostではありません。`Ctrl+C` で終了します。`test/` はVSIXに同梱しません。

## 変更時の注意

本体のデータ仕様を変えたら、Schema・GUI・データ仕様書・サンプルの対応も確認します。保存周辺では外部編集との競合を上書きしないこと、失敗時に未保存内容を残すことを維持してください。実機での確認項目は [TESTING.md](../TESTING.md) にあります。

## 第5段階の開発・検証

直接保存は `web/file-access.js` と `web/host.js` に閉じ込めた。`npm run check` は新ファイルを含む19ファイル、`npm test` は96件。通常のWeb読込・GUI・ダウンロードを維持し、共有coreとVS Codeの保存処理は変更していない。本番依存、lockfile、名称・識別子・版数も維持する。

```sh
npm run check
npm test
npm run test:web
node --test test/ui-dom-check.js test/web-dom-check.js
npm run build:web
node test/web-browser-check.js
node test/web-save-browser-check.js
node test/web-native-file-check.js
npm run package
```

DOM試験はjsdom 26.1.0を外部に用意し、必要に応じて `NODE_PATH` を指定する。Web13件と共有UI12件、計25件。ブラウザ試験もPlaywrightを検証用に用意し、既存の `CRC_BROWSER_EXECUTABLE` / `CRC_BROWSER_ARGS` を使用する。`CRC_CAPTURE_DIR` は任意の画像保存先。実行時依存へは追加しない。

`web-save.test.js` は生バイト競合、保存途中の外部変更、権限・読込・write・close・abort・読戻し失敗、結果不明時の停止、保存中の追加編集／二重保存／切替、取消・解放・不正UTF-8を検証する。`web-save-browser-check.js` は実ブラウザのGUIを模擬ハンドルへ接続するため、OSファイル選択やネイティブ書込成功の証明にはならない。`web-native-file-check.js` はテスト用一時ファイルのネイティブAPI読込・書込を試す。選択の代わりにCDPドラッグから得たネイティブハンドルをテスト内だけで渡し、成功・拒否を区別して出力する。今回の環境では拒否となり、元ファイルと編集中内容の保持を確認した。

利用者の通常保存・再読込・外部変更時の保存停止の報告を自動試験と照合し、第5段階を完了とした。実機環境の詳細と個別試験の未確認範囲は [STAGE5_ACCEPTANCE.md](STAGE5_ACCEPTANCE.md) に残す。完了記録を含む配布物は `stage5-completed` 名で再生成する。第6段階開始前に、対象ソースが第5段階の成果物に一致しているか確認し、利用者の差分を保護する。

## 第6段階の開発・検証（2026-10-01 JST）

現在は表示データの捕捉・UTF-8ダウンロード・明示保存に対応する。core・Schema・VS Codeホスト・本番依存・lockfile・名称・識別子・0.1.0を維持した。ホスト契約と二つの保存状態は [architecture.md](architecture.md) に記録する。第5段階完了版との照合では27対象中、実装・テスト・完了記録25対象が一致し、MGMTと工程表にはユーザーの更新があった。取得したユーザー差分 `.gitignore`、`MGMT.md`、工程表、`prompt/STAGE6_PROMPT.md` を保持した。

```sh
npm run check
npm test
npm run test:web
node --test test/ui-dom-check.js test/web-dom-check.js
node test/web-browser-check.js
node test/web-save-browser-check.js
node test/web-view-browser-check.js
node test/web-view-native-check.js
npm run build:web
npm run package
```

通常116件、Web DOM19件、共有UI込み31件。`test/web-view.test.js` は表示データの往復・命名・別基準・競合・権限・各書込段階の失敗・保持・非同期競合・UTF-8を検証する。ブラウザの7表示操作群は実Chromiumの入力・描画・実ダウンロードと模擬ハンドルでの保存・障害を組み合わせる。`web-view-native-check.js` はネイティブファイルハンドルをCDPのドロップで得て選択だけを橋渡しする。read・permission・writeはネイティブのまま試し、成功／拒否を区別して記録する。今回、ネイティブ読込と拒否時保護を確認したが、保存成功は実機確認待ち。

jsdom26.1.0、Playwright、検証用Chromiumはプロジェクト外で用意する。本番依存へ追加しない。`CRC_BROWSER_EXECUTABLE`、`CRC_BROWSER_ARGS`、`CRC_CAPTURE_DIR` は従来の任意指定を使う。Linuxコンテナーでは起動用にno-sandbox、no-zygote、single-process、SwiftShader等が必要だった。Webセキュリティは無効化していない。日本語フォントは検証環境にのみ置き、配布物へ含めない。

配布物は `dist/character-relationship-chart-web-stage6.zip` と `dist/character-relationship-chart-stage6.vsix`。直接反映できない場合は取得時82ソースのSHA-256を守るWindows反映補助を提供する。`.git` を要求し、差分が増えた場合は反映前に停止する。バックアップ・commit/push・削除による置換は行わない。反映用補助のPowerShell7/Linux試験とWindows5.1／選択ダイアログの未確認は区別する。

第6段階の実機確認とソース反映が終わるまで第7段階には進まない。次工程の実行指示は [STAGE7_PROMPT.md](STAGE7_PROMPT.md)。

再開時の記録更新では [TESTING.md](../TESTING.md) の根拠ログ表を使い、試験実行・既存ログ照合・配布物照合・実機報告を分ける。0バイトのログは結果として採用しない。ネイティブ表示APIは `verification/stage6/web-view-native-check.json` を参照し、権限拒否時の保持を正常保存の成功へ読み替えない。実機報告は [STAGE6_ACCEPTANCE.md](STAGE6_ACCEPTANCE.md) の記入欄へ追記する。

## 第6段階不具合の再発防止試験（2026-10-01 JST）

`test/stage6-regression-dom-check.js` はjsdomで全座標・カメラ・配置方式・表示状態の往復、固定座標署名・人物ID・別設定・未反映フォーム保持、取得喪失／ページ状態切替／複数ポインターを検証する。`test/stage6-regression-browser-check.js` は実Chromiumで全座標を実ダウンロードJSONと照合し、復元、A/B/C連続ドラッグ、背景パン、ネイティブcapture解放、タブ／ページ復帰を確認する。VS Code側は本番UI／アダプターと拡張を模擬APIのHTTP fixtureへ接続し、保存／再読込を検証する。実Extension Hostとは区別する。

```sh
node --test test/ui-dom-check.js test/web-dom-check.js test/stage6-regression-dom-check.js
node test/stage6-regression-browser-check.js
```

ブラウザ試験の実行ファイル・起動引数は従来の `CRC_BROWSER_EXECUTABLE` / `CRC_BROWSER_ARGS` を利用する。`CRC_WEB_DIR` を指定すると、再ビルドせず指定した展開済みWeb配布物を検査する。VS Code fixtureはローカル8765番を使う。検証専用依存・フォントは配布しない。Webセキュリティを無効にする起動引数は使用しない。実機再確認は報告書末尾の今回分に絞る。


## VS Code再表示の回帰（2026-10-01 JST）

`test/stage6-vscode-redisplay-dom-check.js` は実UI・アダプター・拡張と模擬VS Codeを接続し、実拡張が登録したpanel view-state callbackを発火する。保存JSON、ライブ配置、表示ファイルを開く、同一設定の再通知、再保存、再読込、close/reopenを別々に比較する。変更した設定・ID・固定座標・リセットの既存規則も確認する。

```sh
node --test test/ui-dom-check.js test/web-dom-check.js test/stage6-regression-dom-check.js test/stage6-vscode-redisplay-dom-check.js
node test/stage6-vscode-redisplay-browser-check.js
```

DOMは検証用jsdom、ブラウザは検証用Playwright／Chromiumを外部に用意する。既存の `CRC_BROWSER_EXECUTABLE` / `CRC_BROWSER_ARGS` / `CRC_CAPTURE_DIR` を使用可能。ブラウザ試験の `CRC_SHARED_UI_MAIN` は原コードとの比較用であり製品オプションではない。実Chromiumと実Extension Host／Windows実機を区別する。配布と同版数導入確認は [追加修正記録](../change-details/character-relationship-chart-stage6-vscode-redisplay-fix-2026-10-01-ja.md)。


## 第7段階の開発・検証（2026-10-04 JST）

現行はメモリーUndo/Redo実装・自動検証済み、利用者の最終確認待ち。第1〜6段階の完了を維持する。上記の各段階の待機／バックアップを行わない記述は当時の履歴であり、現在の更新手順ではない。

`package.json` のcheckへ `web/history.js` を追加。本番／開発依存・lockfile・名称・manifest 0.1.0は維持。通常試験は132件。新規 `web-history.test.js` 16件、`stage7-history-dom-check.js` 6件、`stage7-history-browser-check.js` 7操作群を含む。共有UIの関連回帰として第6段階の配置・再表示試験も実行する。単なる第6段階完了判定の再試験ではない。

```sh
npm run check
npm test
npm run test:web
node --test --test-isolation=none --test-reporter=tap test/*.test.js
node --test --test-isolation=none --test-reporter=tap test/ui-dom-check.js test/web-dom-check.js test/stage6-regression-dom-check.js test/stage6-vscode-redisplay-dom-check.js test/stage7-history-dom-check.js
node test/stage7-history-browser-check.js
node test/web-browser-check.js
node test/web-save-browser-check.js
node test/web-view-browser-check.js
node test/stage6-regression-browser-check.js
node test/stage6-vscode-redisplay-browser-check.js
node test/web-view-native-check.js
npm run build:web
npm run package
```

今回のNodeは24.19.0、npm11.9.0、jsdom26.1.0。PlaywrightとChromium143.0.7499.0はプロジェクト外の検証用。`--test-isolation=none` は今回の環境で個々の件数をTAPに出す補助実行で、上記npmコマンドも実行している。Chromium標準ダウンロードが壊れたZIPを返したため、検証専用の配布バイナリーを使用。single-processで最後のcontextを閉じると終了する制約は、配置回帰試験のcontext後処理をbrowser終了まで遅らせて解決。製品コード・試験の判定条件は緩めない。同名ファイル再読込の既存試験は、変わらないファイル名でなく読込後の人物IDを待つよう修正した。

`CRC_WEB_DIR` は第7段階履歴試験と配置回帰で展開済み配布物を指定可能。Web ZIPはビルドの9ファイルを格納し、VSIXは `npm run package` の生成物を第7段階名でも保存する。実物とソースのSHA-256は変更明細・監査JSONを参照。ネイティブ保存・模擬API・実Extension Hostの範囲を混同しない。

既存ファイルを変更する場合は、完成内容の準備→同じディレクトリのバックアップ確認→直前の内容・版照合→元ファイル自体を `stem.backup-YYYY-MM-DD-NN.ext` へ改名→改名と原文保全確認→元パスへ新規作成→検証とする。日付はAsia/Tokyo、未使用01以降。コピーによるバックアップ・直接上書きは禁止。外部差分なら停止する。生成済みのdistも再ビルドで直接上書きせず、新しい一時出力を完成させてから同じ手順で置換する。製品の利用者データ保存にこのバックアップ手順を追加しない。

## 第8段階の検証（2026-10-10 JST）

新規 `test/web-svg.test.js` はMIME/名前、出力失敗、未反映入力、履歴・dirty・両競合停止の保持を検証する。`npm test` に含まれる。新規 `test/stage8-svg-browser-check.js` は配布相当のHTMLをオフラインで開き、実SVGダウンロードと再表示、長いタイトル・描画・特殊文字、編集/Undo/Redo/再読込、注入した故障、320/390/768px、Tab/Enter/Escを確認する。保存ハンドルは模擬API。

```sh
npm run check
npm test
npm run test:web
node --test test/ui-dom-check.js test/web-dom-check.js test/stage6-regression-dom-check.js test/stage6-vscode-redisplay-dom-check.js test/stage7-history-dom-check.js
node test/stage8-svg-browser-check.js
npm run build:web
npm run package
```

jsdom / Playwright / Chromiumは従来どおり検証専用の環境から供給し、実行時依存へ追加しない。ブラウザの実行ファイル等は既存 `CRC_BROWSER_EXECUTABLE` / `CRC_BROWSER_ARGS`、保存済みビルドの試験には `CRC_WEB_DIR`、画像保存には `CRC_CAPTURE_DIR` を使える。過去の件数と混同せず、今回の結果は `TESTING.md` を参照。

出力の公式根拠: [HTML download処理](https://html.spec.whatwg.org/multipage/links.html#downloading-resources)、[File APIのBlob URL生成・解放](https://www.w3.org/TR/FileAPI/#creating-revoking)、[XMLSerializer](https://developer.mozilla.org/en-US/docs/Web/API/XMLSerializer/serializeToString)。2026-10-10 JST参照。アプリの案内はダウンロード開始までとし、完了・中止の確定をしない。

## 第9段階の回帰検証

第8段階のコマンドに加え、構成移動で入口が変わったWeb・共有UI・VS Code連携について、`test/*-browser-check.js` を対象に既存ブラウザ試験を実行する。`test/web-*-native-check.js` と `test/web-native-file-check.js` のネイティブAPI結果は権限許可と拒否を区別する。展開したWeb ZIPはオフラインで、VSIXは隔離したExtension Hostで確認する。配布物の実機手順は [第9段階の確認手順](STAGE9_ACCEPTANCE.md)。

## 関係リスト検索の回帰検証

`npm run test:web` には、検索だけでは設定・表示・履歴を変更しないこと、絞り込み中の編集・追加・削除、名前変更、Undo/Redo、切替と未反映入力の保護の検証が含まれる。`node test/relationship-filter-browser-check.js` は320px幅でのキーボード操作、ChromiumのIME合成と確定、実際のダウンロードを検証する。Playwrightは検証用に外部に用意し、`CRC_WEB_DIR` に展開済みWeb ZIPのパスを指定できる。`CRC_BROWSER_EXECUTABLE` と `CRC_BROWSER_ARGS` は既存のブラウザ試験と同じ。検証結果は [TESTING.md](../TESTING.md)。

## 第10段階の配布検証

`npm ci` と `npm run build:web` を新しい2か所の作業コピーで実行し、生成ファイルごとのSHA-256とZIP全体のSHA-256を比較する。`scripts/package-web.js` が指定ファイルだけを固定順序・固定タイムスタンプで格納する。作業用の依存やブラウザは製品の依存から分ける。既存VSIXの実行コード・依存が同一の場合は第9段階の実Extension Host結果を引き継ぐ。手順は [配布ガイド](RELEASE.md#第10段階のweb配布手順)。
