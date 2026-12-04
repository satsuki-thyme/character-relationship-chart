# 検証結果と実機確認手順

## 保留課題の第6工程 Web 0.1.1 の公開と検証（2026-12-04 JST）

- Windows 11 の隔離作業コピー、Node.js 24.14.0／npm 11.9.0。lockfile で `npm ci --ignore-scripts` を実行し、`npm run check`、`npm test` 153件、`npm run test:web` 22件が成功。依存の Windows バイナリを使用した。最初の `npm ci` は一時環境の npm に `node-gyp` がなく失敗した。
- `npm run build:web` と `scripts/package-web.js` で Web 0.1.1 のZIPを生成。英日READMEに版数を明記し、残る9ファイルは第5工程のZIPとバイト一致した。Windows の `core.autocrlf` による改行変換を無効にしたソースで生成した。
- 展開した Web ZIP を Windows の Chrome 158.0.8127.108 と Edge 158.0.4370.45 で検証。両ブラウザの英語と日本語を、ネットワークを遮断した状態で起動した。320px幅の操作・既存JSONCと表示 v2・変数と診断・実ダウンロード・再読込を確認し、HTTP(S) リクエストとページエラーはいずれも0件。表示 v1 と競合保護は自動試験で確認した。
- 0.1.1 でのOS標準ピッカーを含むネイティブ直接保存、macOS、Linux、Safari、モバイルは再試験していない。第5工程のVSIX実機記録は下記を参照。Marketplace 版の公開・署名・取得は publisher の権限確認後に検証する。[公開準備・配布物の照合](change-details/character-relationship-chart-publication-preparation-2026-12-04-ja.md)
- GitHub Releases の `v0.1.1` から認証なしで ZIP と SHA-256 一覧を再取得し、アップロード前のファイルとサイズ・SHA-256、GitHub API のダイジェストが一致。タグとコミット、ZIP 内の版数と全11ファイルを照合した。再取得した ZIP から Chrome で英語・日本語をオフライン起動し、編集・ダウンロード・再読込まで再確認した。[公開リリース](https://github.com/satsuki-thyme/character-relationship-chart/releases/tag/v0.1.1)
- Marketplace 候補VSIXの両 manifest、収録物、隔離した Windows VS Code 1.149.0 で `satsuki-thyme.character-relationship-chart@0.1.1` の導入を確認。旧IDで保存した設定・表示 v1／v2 を新IDの実 Extension Host で開き、位置と曲線が一致。編集・保存後もコメントと変数参照を保持した。 Marketplace からの取得と署名の検証は公開後に行う。

## 保留課題の第5工程・英語化（2026-12-04 JST）

- Node 153件、Web DOM 22件、共有UI等のDOM 27件、構文検査が合格。言語によるJSONCの編集結果・湾曲キー・表示データv1／v2の不一致がないことを検証した。
- Windows 11のChrome・Edgeで、Web ZIPを展開して英語・日本語をオフラインで検証。320px幅で手動湾曲を含む例、人物名検索、未定義変数の診断・入力保持、設定と表示データのダウンロード・再読込、別言語を開く際の元タブ保持を確認した。外部通信とページエラーは0件。
- VS Code 1.149.0の実Extension Hostで英語・日本語のサンプル作成、GUI検索、420px幅の編集とディスク保存を確認した。ネイティブ直接保存を使ったWebの言語別実機試験、別OS・Safari・モバイルは今回未確認。[変更明細](change-details/character-relationship-chart-localization-2026-12-04-ja.md)

## 保留課題の第4工程・サンプル設定ファイルの作り替え（2026-12-04 JST）

- 整形前後で解析結果とコメントを照合。4グループ、6人物、8関係の設定と図が一致した。
- Windows 11のChromeとEdgeで、Web ZIPから起動時の表示と設定ダウンロードをオフラインで確認。配布ファイルとダウンロードのJSONCは同じバイト列だった。
- VS Code 1.149.0の隔離環境に指定VSIXを導入し、サンプル作成コマンドで同じJSONCを保存し、図が開くことを確認した。
- 構文検査、Node 150件、Web DOM 22件が合格。[変更明細](change-details/character-relationship-chart-sample-format-2026-12-04-ja.md)

## 保留課題の第3工程・設定ファイルの変数（2026-12-04 JST）

| 環境・コマンド | 結果 |
| --- | --- |
| Windows 11 26H2（26300.10075）、Node.js 24.14.0／npm 11.9.0 | `npm run check` 合格。Node 150件、Web DOM 22件、共有UI・履歴等の追加DOM 27件が合格。解析位置、互換性、GUI編集、両ホストの外部変更停止を確認。 |
| JSON Schema Draft 7（Ajv 8.20.0） | 本体17ケース・表示3ケース合格。定義・参照・旧文字列とエスケープを検証し、未定義・循環・展開後の色を共通coreで検出することを確認。 |
| Chrome 158.0.8127.37・Edge 158.0.4370.45（展開したWeb ZIP） | file URLのオフライン状態で新旧JSONC、展開後の表示と人物名検索、参照式の入力、無効入力の保持、Undo/Redo、表示v1／v2、湾曲、ダウンロードと再読込を確認。Chromeで設定・表示保存、履歴、関係検索、SVGの追加回帰が合格。 |
| Windows Chromeの実ファイルハンドル | 直接保存・読戻しと再読込、外部で変数を書き換えたときの停止、権限拒否時の原本保持とダウンロードを確認。ファイル選択はCDPから実ハンドルを取得。 |
| VS Code 1.149.0／Electron 43.8.13（実Extension Host） | 指定VSIXを隔離環境に導入、同梱50ファイルを照合して再読込。GUI検索・不正入力の保持・保存、参照式・コメント・湾曲v2の復元、変更した定義の再読込、無効な外部変更時の直前の図、旧JSONCとv1の表示を確認。 |

OS標準ファイルピッカー、Edgeのネイティブ直接保存、Firefox・Safari・macOS・Linux・モバイルでの今回の機能は未確認。VS Codeの設定上書き停止は模擬API試験で確認した。[変更明細](change-details/character-relationship-chart-config-variables-2026-12-04-ja.md)

## 保留課題の第2工程・関係線の湾曲調整（2026-12-03 JST）

| 環境・コマンド | 結果 |
| --- | --- |
| Windows 11 26H2（26300.10075）、Node.js 24.14.0／npm 11.9.0 | `npm run check` 成功。 `npm test` 142件、`npm run test:web` 22件、共有UI・表示・履歴の追加DOM回帰27件が合格。 |
| Chrome 158.0.8127.37、Edge 158.0.4370.45、展開した Web ZIP | 旧表示データ、線のプレビューとEsc、直線・並行線・自己関係、1操作のUndo/Redo、v2ダウンロード／再読込、設定のバイト一致、SVGの経路・矢印・線種・範囲、ラベル選択・リセット・パン・390px幅を確認。両方ともHTTP(S)要求とページエラー0件。Chromeで既存ブラウザ回帰8本合格。 |
| Windows Chromeの実ファイルハンドル | 許可時のv2直接保存・読戻し・再読込、外部変更時の保存停止、拒否時にファイルを維持してv2をダウンロードできることを確認。ファイル選択はCDPのドロップから取得した実ハンドルに接続。 |
| VS Code 1.149.0／Electron 43.8.13、実Extension Host | 指定VSIXを隔離環境に導入し、50ファイルを同梱内容と照合してウィンドウを再読込。線の実ポインター操作・Esc、3調整の自動保存と設定のバイト一致、閉じて開き直したときの復元、選択・リセット・パン、簡易保存ダイアログでSVGの実ファイルを確認。 |
| 配布物 | `npm run build:web`、`npm run package` が成功。Web ZIPは別出力で再ビルドし、バイト一致。VSIXはmanifest・コマンド3件・実行時依存・除外を照合。 |

ChromeのOS標準ファイルピッカー、Edgeのネイティブ直接保存、macOS・Linux・Safari・モバイル実機は今回未確認。ポインター取得喪失と `pointercancel` はDOM試験で確認した。詳しくは [変更明細](change-details/character-relationship-chart-edge-bend-2026-12-03-ja.md)。原ログと照合結果は `verification/edge-bend/`。

## 保留課題の第1工程・関係リストの検索（2026-12-03 JST）

- Windows 11 26H2（26300.10075）、Node.js 24.14.0／npm 11.9.0。隔離コピーに既存lockfileで依存を用意。構文18ファイル、Node 136件、Web DOM 21件（検索2件追加）、共有UI・既存回帰DOM 27件が合格。
- 展開したZIPをWindows Chrome 158.0.8127.37とEdge 158.0.4370.45の320×670 pxでオフライン実行。始点・終点、大小文字、変換中と確定時（CDP）、該当なし、検索解除、Tab・Enter、未反映フォーム保護、Web Undo/Redo、設定・表示のダウンロード同一性、SVG出力を確認。両環境ともHTTP(S)要求・ページエラー0件。
- Chromeで既存ブラウザ回帰7スクリプトが合格。設定・表示の直接保存用試験は模擬ハンドル。新しいZIPのネイティブ直接保存や物理キーボードからのWindows日本語IME、macOS・Linux・Safari等は今回未実施。
- VS Code 1.149.0（Electron 43.8.13）の隔離環境へ配布VSIXをインストールしてリロード。導入先50ファイル、両端の名前検索、設定・表示データのバイト同一性、未反映入力の保持、元の配列位置での編集・追加・削除、JSONCの部分更新とテキスト側Undo/Redo、別設定への切替を確認。

原ログ・配布物照合・バックアップ照合は `verification/relation-filter/`。実機操作の範囲と配布SHA-256は [変更明細](change-details/character-relationship-chart-relation-filter-2026-12-03-ja.md) を参照。

## 第10段階・Web配布の正式確認（2026-12-03 JST）

Windows 11 26H2（26300.10075）を今回の検証済み配布環境とする。ZIPを全展開し、同梱 `index.html` をファイルURLで開いた。Playwright 1.56.1を使用し、Chrome・Edgeはインストール済みブラウザ、Firefox・WebKitはPlaywright同梱ビルド。

| 環境 | ローカル利用・出力 | 直接保存 |
| --- | --- | --- |
| Chrome 158.0.8127.37 | オフライン設定下で合格 | 実ファイルハンドルで許可・拒否を検証。設定と表示データの書込・再読込、外部変更での設定保存停止、拒否時の元ファイル保持と両ダウンロードを確認 |
| Edge 158.0.4370.45 | オフライン設定下で合格 | APIとボタン表示を確認。設定・表示の模擬ハンドル12操作群で正常系、拒否・競合・書込失敗・結果不明と実ダウンロードを確認。ネイティブ書込は未確認 |
| Firefox 142.0.1（Playwright版） | オフライン設定下で合格 | 元ファイル用ピッカーAPIがなく、直接保存ボタンは非表示。設定・表示・SVGを実ダウンロード |
| WebKit 26.0（Playwright版） | オフライン模擬の初回ナビゲーションで内部エラー。HTTP(S)を遮断する別試験でファイルURLの全操作は合格、外部リクエスト0件 | ピッカーAPI未提供。Safari実機の確認は別途必要 |

ブラウザ共通の試験では、起動・スタイル、ファイル選択による設定と表示データの読込、GUI編集・Undo/Redo、コメント付き設定・配置・日本語SVGの実ダウンロード、再読込による配置復元、不正データでの保持まで確認した。合格4プロファイルでページエラー・HTTP(S)リクエストはいずれも0件。

Chromeのネイティブ書込は一時プロファイルで許可・拒否を設定し、選択だけをCDPドロップで取得した実ファイルハンドルに差し替えた。書込権限・読込・書込・照合はブラウザの実API。標準ピッカーを含めた一連の代理操作は完走できなかった。Dropbox同期フォルダーでの試行では一度、実ファイルへの保存結果を確認できず停止し、元のバイトを保持した。Dropbox同期の対象外の検証用フォルダーで成功・再読込・外部変更停止と拒否時の保護を確認した。新規表示ファイルのネイティブ保存ピッカー、Edgeのネイティブ書込、一般配布版Firefoxの実機、macOS・Linuxデスクトップ・Safari・モバイルは未確認。

| 自動試験・配布物 | 結果 |
| --- | --- |
| 構文、Node、DOM | `npm run check`、`node --check scripts/package-web.js`、`npm test` 136件、`npm run test:web` 19件に合格。共有UI DOM・Chromeの第9段階結果も実行コード一致を根拠に引き継いだ |
| 再現性 | Node.js 24.14.0／npm 11.9.0の2作業コピーで `npm ci` とWebビルドを独立実施。10ファイルと固定メタデータのZIPがバイト一致。同名ZIP、必須ファイル欠落、余分なビルド出力の除外も確認 |
| ライセンスと除外 | 展開ZIPとビルド出力10件を照合。MIT 2件、第三者表示、例題を収録し、VS Codeコード、開発依存、試験・管理資料とバックアップを収録対象から除いた |
| VSIX | `npm run package` で比較用52件を生成。第9段階指定VSIXとの差分は両言語READMEと第三者表示の3件。manifestと全実行コードがバイト一致し、指定VSIXの実Extension Host結果を引き継いだ |

原ログは `verification/stage10/`。正式判定と配布SHA-256は [第10段階変更明細](change-details/character-relationship-chart-stage10-distribution-2026-12-03-ja.md)。

## 第9段階・構成移動と配布物の回帰（2026-12-03 JST）

Windows 11 26H2（26300.10075）、Node.js 24.14.0、npm 11.9.0、Chrome 158.0.8127.37、VS Code 1.149.0（Electron 43.8.13）で確認。試験はlockfileによる一時コピーへの `npm ci`、jsdom 26.1.0、Playwright 1.56.1 を使用。原ログは `verification/stage9/`。

| 検証 | 結果 |
| --- | --- |
| `npm run check` / `npm test` | 構文18ファイル、Node 136件すべて合格。解析・編集・Schema・保存失敗・競合・履歴・SVGを含む |
| `npm run test:web` と共有UI/回帰DOM | Web19件、共有UI等を合わせて46件。Web19件は46件の内数 |
| 既存Chrome試験 | 通常UI 8、設定保存5、表示保存7、第6段階共有UI3、VS Code再表示3、履歴7、SVG11の計44操作群。直接保存の成功・競合・失敗は模擬ハンドル。VS Code再表示の3群も模擬APIと実Chrome |
| `npm run build:web` / `npm run package` | esbuild 0.28.2 / vsce 4.0.0で成功。Web ZIP 9件、VSIX 52件（extension配下50件）。配布物を展開し、全ファイルを生成物またはソースと照合した。READMEのリンクはvsceが変換 |
| 配布Web ZIP・オフライン | 展開先 `file:` でChromeをオフラインに設定。編集・Undo/Redo、配置・コメントを含む実ダウンロードと再読込、日本語SVGと検索・ズーム、狭幅・キーボード・取消を確認。HTTP(S)リクエスト・ページエラー0件 |
| 指定VSIX・実Extension Host | 一時プロファイルへの導入先50件を照合し、Windowリロード後に起動。GUI編集でコメント保持、テキストタブのUndo・保存、6人の配置保存と再読込、日本語・矢印を含むSVG保存に成功。VS Codeの簡易保存ダイアログを使用 |

WebネイティブAPIはヘッドレスChromeで別に試行した。Windowsの一時フォルダーに置いた設定ファイルの取得では `SecurityError`、表示データ試験ではタイムアウト。公開サンプル専用の作業フォルダーに移して再試行したが、Webのネイティブ書込成功までは確認できなかった。Chromeのネイティブ保存成功、他OS、Firefox・Safari、VS Code 1.85実機、普段のプロファイルでの導入は未確認。配布物の確認手順と検証対象は [第9段階受入](docs/STAGE9_ACCEPTANCE.md)、保全と反映は [変更明細](change-details/character-relationship-chart-stage9-implementation-2026-12-03-ja.md)。

## 第8段階・Windows代理確認と正式受入（2026-12-03 JST）

**正式完了。** 利用者の承認に基づき、CodexのWindows代理確認を受入証拠に採用した。指定Web ZIP使用、指定VSIX導入・導入後のウィンドウリロード、確認1〜4がすべて合格。下の2節は、それぞれの検証時点の記録。

| 追加した操作 | 結果 | 環境と原ログ |
| --- | --- | --- |
| 確認1のChromeダウンロード履歴と保存先 | 履歴の保存先と実ファイルが一致。 | Windows 26H2（26300.10075）／Chrome 158.0.8127.37。[原ログ](verification/stage8/2026-12-03-windows/acceptance/chrome-location-result.json) |
| 確認3のChrome保存ダイアログでの取消 | 取消後も図・履歴を保持。新規ファイルなし。 | 同上。[原ログ](verification/stage8/2026-12-03-windows/acceptance/chrome-result.json) |
| 確認4のVS CodeのWindows標準保存ダイアログ | SVGの6人・8関係・矢印・日本語・表示座標を確認。 | Windows 26H2（26300.10075）／VS Code 1.149.0（Electron 43.8.13）。[原ログ](verification/stage8/2026-12-03-windows/acceptance/native-vscode-result.json) |

以上の追加操作はCodexが隔離プロファイルで実施した。既存の合格項目は記録を照合して採用した。配布物のSHA-256は再照合して一致した。操作環境と証拠の一覧は [記入票](docs/STAGE8_PHYSICAL_DEVICE_CHECK.md)、判定は [正式完了記録](change-details/character-relationship-chart-stage8-completed-2026-12-03-ja.md)。

## 第8段階・Codex引き継ぎとWindows追加検証（2026-12-03 JST）

**実装・検証済み／実機確認待ち。** Webの確認1〜3とVS Codeの確認4を自動操作で確認した。利用者記入票の4項目は未受領。2026-10-10の結果と原ログは下の節に保持する。

環境はWindowsビルド26300.10075（26H2）、Chrome 158.0.8127.37、VS Code 1.148.0（`661626d0e72f97806550790a98fb87116c9db825`、Electron 43.8.10）。対象は`dist/`の指定Web ZIP・VSIX。受入操作で改修を要する不具合は再現しなかったため、配布物は指定版を使用した。

| 検証 | 結果と範囲 |
| --- | --- |
| 配布物・ソース照合 | SHA-256一覧とZIP／VSIXの実測値が一致。VSIXは53ファイルで50ファイルがソース／ローカル依存とバイト一致。READMEの差分はvsceのリンク変換。manifestは`local.character-relationship-chart`、`0.1.0`、コマンド3件、実行時依存は`jsonc-parser@3.3.1`。Webは9ファイルのうちCSS・HTML等8件を現行ソースと照合。`app.js`は同一ZIPに対する10月の独立ビルド結果を再利用。|
| Node SVGホスト試験 | VS Code内蔵Node 24.22.1で`node --test test/web-svg.test.js`相当を実行し4件合格。模擬ダウンロードによる失敗、未反映入力、Redo、競合停止の保持。|
| Windows Chrome・確認1 | 展開ZIPを`file:`でオフライン起動。実ダウンロードしたSVGを別タブで開いた。日本語、関係線・矢印の参照、移動後の座標、検索とズームにかかわらない全図の出力を確認。ページ例外・HTTP(S)要求は0件。|
| Windows Chrome・確認2 | GUI編集・Undo・Redo後のSVGを照合。SVG出力前後で未保存状態とRedoを比較。設定JSONCと表示データを実際に別ファイルでダウンロードし、コメント・配置・編集後のタイトルを再読込で確認。|
| Windows Chrome・確認3 | 320／390／768 pxでTab・Enter・Esc、メニューのフォーカス復帰、閉じる確認の「戻る」による入力保持を確認。DevTools Protocolでダウンロードを中止し、図・履歴が保持され再試行できることを確認。|
| Windows VS Code・確認4 | GUIのタイトル変更がコメント・整形を保持して保存され、設定テキストタブでCtrl+Z→Ctrl+Sするとファイルのバイト列が元に戻った。人物をドラッグすると、6人分の座標が別の表示ファイルに自動保存された。図を閉じて開き直し、6人の座標が一致した。VS Codeの簡易保存ダイアログ経由で書いたSVGに6人・8関係・矢印・日本語・現在の座標が含まれた。|

Chromeは一時プロファイル、VS Codeは一時ワークスペース・ユーザーデータ・拡張ディレクトリ・共有データを分離して実行。VSIX導入先のmanifestと内容51ファイルを照合した。OSの保存先選択ダイアログやブラウザのダウンロード画面で利用者が中止する操作、普段のプロファイルでの体感、macOSや他ブラウザは今回の結果の範囲外。確認1〜4の操作と記入先は[受入条件](docs/STAGE8_ACCEPTANCE.md)と[記入票](docs/STAGE8_PHYSICAL_DEVICE_CHECK.md)を参照。

今回の原ログはローカルの `verification/stage8/2026-12-03-windows`。配布物照合、環境、変更明細は[引き継ぎ記録](change-details/character-relationship-chart-stage8-windows-verification-2026-12-03-ja.md)を参照。


## 第8段階・実装と自動検証（2026-10-10 JST）

**実装・自動検証済み／実機確認待ち。** 第1〜7段階の完了を維持する。対象配布物と必須4項目は `docs/STAGE8_ACCEPTANCE.md`、記入先は `docs/STAGE8_PHYSICAL_DEVICE_CHECK.md`。

取得時の現行100ファイルをDropbox content hashと一致確認し、第7段階VSIXの実装・Schema・サンプル・manifest計23ファイルと取得ソースのSHA-256が一致した。第7段階Web ZIP/VSIXのSHA-256も完了記録と一致。Dropboxの現行ファイルを正本にし、古い作業コピーはハッシュが一致したバイト列だけを再利用した。`.git` オブジェクトは復元しておらず、今回のGit HEAD/未コミット差分を実測したとは扱わない。Git変更は行わず、既存差分は直前の原本照合と改名退避で保護する。

原ログは `dist/character-relationship-chart-stage8-verification-2026-10-10.zip` 内の `verification/stage8/`。以下は今回実行した結果であり過去の合格の転記ではない。

| 検証 | 結果 | 主な範囲と限界 |
| --- | --- | --- |
| `npm run check` | 成功。`check-final.log` | 本番JSの構文 |
| `npm test` /個別TAP | **136件成功**。`npm-test.log`、`unit-final.tap` | 新規SVGホスト4件を含む。同じ集合の表示形式違いを二重計上しない。VS Code部分は模擬API |
| `npm run test:web` | **19件成功**。`npm-test-web.log` | 下記46件にも含まれる |
| 共有UI/Web DOM | **46件成功**。`dom-final.tap` | 12共有UI＋19Web＋5配置回帰＋4VS Code再表示＋6履歴 |
| SVG実Chromium | **11操作群成功**。`svg-browser-final.log` | 実ファイルダウンロード、UTF-8/MIME/名前、XML/単体SVG再表示、各線種/矢印/自己・複数関係、特殊文字、長い題名、暗/明テーマ、全図・選択強調除外、編集・Undo/Redo・再読込、故障保持、320/390/768px、キーボード |
| 既存Web・設定保存・表示保存・履歴 | **8＋5＋7＋7操作群成功**。`web-browser.log`、`save-browser-final.log`、`view-browser.log`、`history-browser.log` | 実ブラウザの入力・描画・ダウンロード。成功/競合/拒否/故障/取消のファイルハンドルは模擬 |
| VS Code再表示・実描画 | **3操作群成功**。`vscode-browser.log` | 実共有UIと拡張コード＋模擬VS Code API。実Extension Hostではない |
| `npm run build:web` / `npm run package` | 成功。`build-web.log`、`package-initial.log` | Web9ファイル、VSIX53項目。0.1.0と既存依存を維持 |
| 配布物監査 | 成功。`artifact-audit.json` | VSIX50ファイルはバイト一致、READMEはvsceの相対リンク変換のみ。Web9ファイルが独立ビルドと一致。バックアップ・試験・Web・管理用資料はVSIXから除外 |
| 展開した最終Web ZIP | 上記SVG11操作群を再確認。`artifact-browser.log` | 別の11件として合計へ加算しない。画像は `artifact/` |

Node 24.19.0 / npm 11.9.0 / jsdom 26.1.0 / Playwright 1.62.1 / Linux Chromium 143.0.7499.0。実ブラウザは合計41操作群。Webの通常動作はfile URL・オフライン、HTTP(S)要求ゼロ。VS Code試験用のローカルサーバーは製品の通信と別。インストール済み依存は現行lockfileと同一の既存環境を複製して `npm ls --depth=0` で3件を確認し、今回 `npm ci` は行っていない。新依存の導入・lockfile変更なし。

### 試験中の修正と区別

- 新規ブラウザ試験の構文誤りと、CSS算出後の線種表記（`7px, 5px`等）を固定文字列と比較した誤りを修正。アプリの線種を変更したのではない。
- 既存設定保存ブラウザ試験が旧ボタン名「保存」を待ってタイムアウトしたため、新表示「設定を保存」へ期待値を更新。保存状態/内容/競合の検証は維持し、再実行成功。初回ログを履歴として残す。
- 長い題名の欠け、選択線の太さの混入を共通SVG出力で修正。保存通知にgraphがない場合も、保持中の有効な図から出力できるようボタン判定を修正した。
- メニュー内のキーボードフォーカスをEscでsummaryへ戻す。自動検証で確認。

### 未実施・残条件

Windows/macOS、他ブラウザ、実VSIX導入/Extension Host、ネイティブOSピッカー/直接保存成功は今回未実施。過去の実機okを今回の結果へ転用しない。未反映モーダル背後への出力拒否は故障注入のdispatchで、実際にモーダル背後をクリックできたという意味ではない。ブラウザのダウンロード中止/保存完了をアプリで確定しない。フォントはSVGへ埋め込まない。

正式完了は指定配布物を使った利用者4項目とVSIX導入/Windowリロード確認後。新たな問題がなければ自動検証を繰り返さず照合する。


## 第7段階の正式受入完了（2026-10-09 JST）

指定第7段階VSIXの導入・Windowリロードの利用者追加報告を受領し、受入項目1〜6の実機結果と既存自動検証を照合して、第7段階を正式完了と判定した。報告対象日は2026-10-09、実行時刻は未記載。環境はWindows 11 Pro 26H2（26300.9550）、Chrome 154.0.8037.98、VS Code 1.141.0（commit 2a59476c9bfcb90b3ddc372c36762471b7dfad1c）。報告されたWeb ZIP・VSIX・検証ZIPのSHA-256は実装記録の値に一致する。これは配布物のハッシュであり、VS Codeインストール先の実測ハッシュではない。

項目5のフォーム破棄・履歴保護・別作品への混入防止は実機報告でok。モーダル編集中に表示データだけを再読込する動作は実機未実施で、フォーム保持は既存の自動試験による。項目6のUndoは事前に開いた `.jsonc` テキストタブで実施したもの（相関図Webview上のCtrl+Zとは別）。下書きの常時保存は「当面採用しない」。

今回の作業は既存記録と追加報告の照合であり、自動テスト・実機試験の再実行はなし。以下の完了前の「保留／未受領」は当時の経緯として保持する。根拠は[受入確認](docs/STAGE7_ACCEPTANCE.md)、[追加報告](docs/Stage7-Report-on-the-Implementation-of-Designated-Stage7-VSIX-and-Window-Reloading.md)、[正式完了記録](change-details/character-relationship-chart-stage7-completed-2026-10-09-ja.md)。第8段階の実装は未着手。

## 指定第7段階VSIXの導入とWindowリロードに関する報告（2026-10-09 JST）

[指定第7段階VSIXの導入とWindowリロードに関する報告（2026-10-09 JST）](/docs/Stage7-Report-on-the-Implementation-of-Designated-Stage7-VSIX-and-Window-Reloading.md)

## 第7段階・利用者の実機結果を受領（2026-10-09 JST）

受入項目1〜4はWebでok。項目5は、未反映フォームでUndo/Redoが無効になること、明示的に「破棄して続ける」で編集画面を閉じられること、別設定で履歴・以前の配置が混ざらないことを利用者が確認した。表示データだけの再読込による未反映フォーム保持は既存のDOM・実ブラウザ自動試験で確認し、実機の直接操作とは区別する。項目6はVS Code版でGUI編集・保存・再表示・ドラッグがokで、`.jsonc` のテキストエディターを事前に開いたうえでCtrl+Zを試すと戻せたと報告された。Webview上のCtrl+ZをVS CodeのUndoと数えない。

下書き保存は「当面採用しない」と決定。指定第7段階VSIXの導入とWindowリロードは今回の報告から確定できないため、正式完了は保留。利用者報告を受領した日付は実機試験日ではない。今回のAI作業で自動試験を再実行しておらず、以下の2026-10-04自動検証件数は過去の履歴。詳細は [第7段階の受入確認](docs/STAGE7_ACCEPTANCE.md) と [整理記録](change-details/character-relationship-chart-stage7-acceptance-review-2026-10-09-ja.md)。

## 第7段階・実装と自動検証（2026-10-04 JST）

**Undo/Redoの実装・自動検証済み。利用者の最終確認と下書き保存の採否待ち。** 第1〜6段階の完了を維持し、第8段階は未着手。以下の第6段階以前の待機記述は各時点の履歴として保持する。今回の原ログは `verification/stage7/`、監査と取得時／反映後の対応は [変更明細](change-details/character-relationship-chart-stage7-implementation-2026-10-04-ja.md) を参照する。

再開時に現行Git HEAD `9257b65ba87ae298421188e7ca79803b74930a62` と取得時に未コミット差分がないこと、第6段階修正版VSIXの実装22対象と現行ソースの一致を確認した。第6段階Web ZIP／VSIXのSHA-256と完了記録も一致した。第6段階の完了判定を再実行するための試験は行わず、以下は第7段階の変更と共有UI回帰のための実行である。以前の実機試験日や導入先ハッシュは未記載のまま維持する。

| 検証 | 結果・原ログ | 範囲と限界 |
| --- | --- | --- |
| `npm run check` | 成功。`check-final.log` | 本番JS20ファイルの構文確認 |
| `npm test` | 成功。`unit-final.log`、個別結果 `unit-final.tap` 132件成功 | 新規履歴16件を含む。VS Code連携は模擬API。今回の環境で個別件数を出すため `--test-isolation=none --test-reporter=tap` も実行 |
| `npm run test:web`、共有UI/Web DOM | Web19件を含む合計46件成功。`web-dom-final.log`、`dom-final.tap` | 12共有UI＋19Web＋5配置回帰＋4VS Code再表示＋6履歴。Web19件を二重計上しない |
| 実Chromium：Webの基本・設定保存・表示保存 | 8＋5＋7操作群成功。`web-browser-final.log`、`save-browser-final.log`、`view-browser-final2.log` | 実描画・入力・ダウンロード。保存成功／故障は模擬ハンドル |
| 実Chromium：配置・VS Code再表示 | 3＋3操作群成功。`layout-browser-final2.log`、`vscode-browser-final.log` | 実共有UI／アダプター／拡張コードを模擬VS Code APIと接続。実Extension Hostではない |
| 実Chromium：履歴 | 7操作群成功。`history-browser-final.log` | 人物ドラッグ、ID・所属・参照・コメント、独立した保存基準、未反映入力、保存中拒否、競合停止、別作品分離・390px・オフライン |
| ネイティブファイルAPI | 実ファイル読込・書込拒否時の保護に成功。`native-view-final.log` | CDPドロップで選択だけ橋渡し。getFile／permission／writeはネイティブ。OS pickerはAbortError、readwriteはdenied。直接保存成功は未確認 |
| `npm run build:web`、`npm run package` | 成功。`build-web.log`、`package-final2.log` | 現行ソースのWeb9項目、VSIX53項目。元の0.1.0、依存と識別子を維持 |
| 配布物監査 | `artifact-audit.json`。VSIX実装22対象一致、保護対象16ファイル不変、Web独立再ビルド全9項目一致 | 入れ子ZIP／VSIX・バックアップ・検証専用依存を除外。配布名とSHA-256は変更明細 |
| 展開した最終Web ZIP | `artifact-browser-final.log` 7操作群再確認、日本語フォントで390px画像も確認 | 上の履歴7群の配布物確認であり、新規7群として合計へ加算しない |

Node24.19.0／npm11.9.0／jsdom26.1.0／Linux Headless Chromium143.0.7499.0。実ブラウザ合計33操作群、ページの通常操作でHTTP(S)要求ゼロ、オフラインのfile URL起動・編集・出力を確認。VS Code fixtureのローカルHTTP通信は検証用で、Web製品の通信とは分ける。CSPの接続禁止、永続保存への書込なしを確認。検証専用のPlaywright、Chromium、Noto日本語フォントは製品へ含めない。

### 履歴・保存・復旧の検証対象

全体／人物／グループ／関係の反映と削除、BOM・CRLF・JSONCコメント、IDと接続関係・複数所属、全人物配置・固定座標署名・配置方式・カメラ・uiの往復を確認した。同期UI配置更新は設定編集と一操作。新規設定／表示編集でRedoを破棄し、同値捕捉・失敗・ダウンロードは破棄しない。画面寸法だけの補正と小数カメラでもRedo・保存済み表示判定を維持する。

Undo/Redoは最新の読込／照合済み保存内容と比較して設定／表示のdirtyを独立計算し、明示選択ハンドル・生バイト基準・保存スナップショット・競合／結果不明の停止を戻さない。設定／表示／新規表示保存中は履歴操作を拒否し、保存中の追加編集は残る。古い設定版と遅い設定／表示読込応答の無効化、同名別設定、表示だけの正常読込による履歴境界、失敗／取消時の履歴・フォーム保持、100操作／概算16MiB上限も検証した。

### 途中で検出した問題と扱い

- 出力捕捉時の画面寸法補正が新規編集扱いとなりRedoを消す問題を修正。`history-browser-initial.log` の失敗後、最終履歴試験と小数寸法の追加Node試験に成功。
- ページ終了後の遅いUI通知によるDOM例外を修正。初回ログを残し、最終Web19件・全DOM46件に成功。
- 既存表示ブラウザ試験が、同名のため変わらないファイルラベルを読込完了条件にしていた。人物IDの実反映と描画フレームを待つよう修正し、実ドラッグの変化も明示確認した。
- 検証用single-process Chromiumが最後のcontext終了で落ちる制約には、試験だけcontextの後処理をbrowser終了まで遅らせた。アプリや判定条件は変更していない。
- サンドボックスでvsceの子プロセス出力が空になった初回package失敗は、承認レビューを通した同じpackageコマンドで解消。入れ子の旧Web ZIP混入を監査で検出し、`.vscodeignore` の除外を補って再生成。旧資料自体は保全した。
- 利用上限による自動承認レビュー失敗で一度ブラウザ再試験が未実行となった。その後の再開で正式に実行し、失敗を成功結果として代用していない。

### 未確認と次の判定

この第7段階版のWindows／macOS・他ブラウザ、OS pickerでの通常選択、ネイティブ直接保存成功、実VSIXの導入・実Extension Host／実Undoは今回未確認。以前の第6段階の利用者okを第7段階の実機結果に転用しない。確認は [STAGE7_ACCEPTANCE.md](docs/STAGE7_ACCEPTANCE.md) の1〜6に限定して依頼する。

ローカル下書き常時保存は未実装で試験対象外。[設計書](docs/STAGE7_DRAFT_DESIGN.md) は復元・破棄・機微データ・元ファイルとの識別・上限・失敗時保持を整理した提案である。ブラウザ保存APIに原子的な比較付き確定がない制限を維持し、最終比較後の外部同時更新を完全に防ぐとは扱わない。


## 第6段階・完了判定（2026-10-02 JST）

**第6段階完了**。利用者は同日06:39 JSTに、指定修正版VSIXについて「導入してWindowのリロードをしてからやったよ。」と回答し、追加3項目が対象版の導入・Windowリロード後の結果だと確認した。前回Web3項目とVS Code追加3項目の本文ok、既存原ログの通常116件・DOM40件・実Chromium18操作群、現行ソースと配布物の照合を合わせ、残る必須確認は解消した。

今回実施したのは導入確認の受領、受入条件と現行記録の照合、文書更新と反映確認。アプリの自動試験、模擬VS Code API試験、実ブラウザ試験、Windows／実Extension Host試験を再実行していない。過去のログ照合と利用者の実機報告を、それぞれの証拠として区別する。

回答受領・完了記録日は2026-10-02 JSTで、正確な実機試験日は未記載。導入確認は利用者の報告であり、導入先main.jsの実測ハッシュは未取得。VS Code詳細版数、実Undo、任意の倍率等や個別権限・故障条件、別OSなどの未確認範囲は維持する。これらは既存の完了条件を妨げない。自動環境のネイティブAPI制限も従来どおり保持する。

第1〜5段階の完了を維持し、第7段階は未着手。今回の保存先・バックアップ・変更明細は [完了記録](change-details/character-relationship-chart-stage6-completed-2026-10-02-ja.md)。以下は各時点の履歴であり、「確認待ち」「未受領」は当時の状態。現行判定は本節と最新の受入資料を正とする。

## 履歴：導入確認受領前の第6段階・実機報告と既存証跡の照合（記録日2026-10-02 JST）

現在: **実機操作は合格報告済み・検証対象の確認待ち**。Web3項目のokを引き継ぎ、VS Code追加3項目はすべて本文okを受領。受入条件の「新VSIXを導入済みと確認」を裏付ける実導入結果が未記載のため完了を保留する。案内のファイル名／期待ハッシュを実測として扱わない。第1〜5段階完了、第7段階未着手を維持する。実機試験日は不明であり、この日付は照合・文書記録日。

| 分類・根拠 | 今回照合した結果 | 限界 |
| --- | --- | --- |
| 既存自動試験: 追加修正証跡ZIPの `check.log`、`unit.log`、`dom.tap` | 本番19JSの構文記録、通常116件、DOM40件（12＋19＋5＋4）成功。Web19件を追加計上しない | 今回の実行結果ではない。VS Code API／ファイルシステムの模擬を含む |
| 修正前比較: `redisplay-before.tap`、`vscode-redisplay-browser-before.json` | DOM4件中2失敗、ブラウザ3群中2失敗。修正後は該当テスト成功 | 過去の失敗を保持し、Windows現象の実Extension Host再現としない |
| 既存実Chromium: `vscode-redisplay-browser-final.json`、`stage6-browser-final.json`、`web-view-browser.json`、`web-save-browser.json` | 3＋3＋7＋5＝18操作群。描画／ポインター／出力と保存・再読込経路 | Chromium153.0.8010.0。VS Code APIとWeb保存ハンドルは模擬を含む。OS picker／実Extension Host試験ではない |
| 既存ネイティブAPI: `verification/stage6-fixes/web-view-native-check-final.json` | 実ファイル読込・権限拒否時の元内容／図／退避保持。pickerはAbortError、書込権限denied | 自動環境でネイティブ表示書込成功は未確認。利用者のWeb実機okと区別 |
| 利用者のWindows実機報告: `docs/STAGE6_PHYSICAL_DEVICE_CHECK.md` | 初回1〜5、前回Web3項目、VS Code追加3項目の本文ok。前回VS Code直接保存後のngは追加結果と区別 | 今回AIがWindowsで実行した試験ではない。追加試験の導入版、詳細VS Code版数・試験日は未記載 |
| 今回行った実物照合 | 証跡ZIPのmanifest25項目が一致。修正版VSIX／Web ZIP／証跡ZIPの実SHA-256が修正記録と一致。監査一覧のVSIX51項目、Web9項目一致。現行ソース19対象がVSIX内対応物と一致。新規回帰2本が証跡内ソースと一致 | ソース19対象の一覧は変更明細。全リポジトリの網羅照合、Web再ビルド、利用者のインストール済み拡張のハッシュ測定は行っていない |

今回、試験コマンド／DOM／ブラウザ／Windows／Extension Hostの再実行、ビルド・パッケージ作成は行っていない。配布物を再生成せず、読込とハッシュ・内容照合を行った。前回Web ZIPと追加修正版Web ZIPは `app.js` だけが異なり、その差は同一graph／layoutの再配置を抑える追加修正に対応する。過去Web3項目の成功を最新ZIPの新たなWindows実機成功とは読み替えない。

完了を妨げる残件は、追加3項目が今回のVSIXの導入・再起動後の結果であることの確認。既にその条件で試験していれば結果の再提出・再試験は不要。実Undo、任意の倍率等、個別の権限・故障条件、別OS、正確な試験日・詳細版数は未確認／未記載として保持し、新たな必須条件にしない。配布物と現行ソースの一致は、利用者環境への導入確認を代用しない。

詳細・バックアップ・反映結果は [今回の変更明細](change-details/character-relationship-chart-stage6-records-review-2026-10-02-ja.md)。以下は各見出しの日付時点の履歴であり、「現在」「未実施」「再確認待ち」は当時の状態を保持している。現行判定は本節と最新受入資料を正とする。

## 第6段階・VS Code直接保存後の再表示修正（2026-10-01 JST）

現在は **修正済み・実機再確認待ち**。前回の実機結果はWeb3項目ok、VS Codeの配置復元ok／直接保存後の復元ng／連続ドラッグok。正本 `docs/STAGE6_PHYSICAL_DEVICE_CHECK.md` の本文結果を採用し、初回報告と前回修正記録を保持する。以下の旧記録にある未受領・未反映という判定は当時のもの。

| 今回実行した検証 | 結果と限界 |
| --- | --- |
| 構文 `npm run check` | 19本番JS成功。新規テスト2本の構文も別途確認 |
| 通常 `npm test` | 116件成功、失敗・取消・スキップ0。保存・競合・編集・SVGの模擬VS Codeを含む |
| 共有UI／Web／回帰DOM | 40件成功（12＋19＋5＋新規4）。Web19件は重複加算しない |
| 新規再表示DOM | 4件は上記40件に含む。実アダプター＋実拡張＋模擬VS Codeで、全座標保存、パネル状態通知、同一設定通知、表示ファイルを開く、再保存、開き直し、再読込、未反映フォーム、固定座標、ID変更・削除、配置切替・リセット |
| 原コードとの比較 | DOM4件中2件が配置の差で失敗、2件成功。実ブラウザ3操作群中2群が同じ配置の差で失敗、1群成功。入力コードは今回取得したmain.jsとハッシュ一致 |
| 新規実Chromium | 3操作群成功。全人物の描画座標と実保存JSON、再通知、表示ファイルを開く、再保存、閉じて開き直し、再読込、配置変更、連続ドラッグ。VS Code APIとファイルは模擬。実Extension Hostではない |
| 既存実Chromium | 表示データ7、設定保存5、前回回帰3の計15操作群成功。Webの復元・直接保存・連続ドラッグ・競合・障害・退避・オフライン。直接保存成功は模擬ハンドル |
| 本番互換性 | core・schema・src・VS Codeホスト・manifest・lockfileは取得時と同じ。形式version1、アプリ0.1.0を維持 |

Linux／Node.js v24.19.0／jsdom26.1.0／Playwright／Chromium153.0.8010.0。検証用依存・フォントはプロジェクト外。標準Playwrightブラウザの取得は不完全ZIPで失敗したため、検証用Headless153を使用。single-process環境で最後のcontextを閉じるとブラウザが終了するため、前回回帰試験のcontext破棄をブラウザ終了時へ遅らせた検証専用ラッパーを使用した。元テストの全assertionを維持し、失敗した最初の環境ログも証跡へ含める。Webセキュリティは無効化していない。

実Extension Host、修正版VSIXのWindowsインストール／再確認、実Undo、今回のOS picker・ネイティブ表示書込成功は自動環境で未実施。前回の利用者によるWeb保存okを今回の自動成功として数えない。対象GitのHEAD/ref/indexを読み、取得した追跡66ファイルのうち23ファイルにindexとの差を確認した。未取得15ファイルとHEAD全treeとの差・staged状態は未確認。ユーザー差分を保護しGitは更新しない。

配布・バックアップ・実際のDropbox反映は [追加修正記録](change-details/character-relationship-chart-stage6-vscode-redisplay-fix-2026-10-01-ja.md) と同名の `-dropbox-receipt.json`、根拠ログは `verification/character-relationship-chart-stage6-vscode-redisplay-fix-2026-10-01.zip` を参照する。

## 第6段階の不具合修正（2026-10-01 JST、実機再確認待ち）

正の実機報告は `docs/STAGE6_PHYSICAL_DEVICE_CHECK.md`。Windows 11 26H2 / Chrome 154.0.8037.59 / HTTPSで初回1〜5はok、6の対応名の勘違いは解決。配置復元と連続ドラッグの不具合を今回修正した。第1〜5段階の完了を維持し、第6段階は修正版の実機再確認待ち、第7段階は未着手。

現行Dropboxの93ファイルと261 Git情報ファイルを取得し内容ハッシュを照合。Git HEAD `e215aee59bc38acfbe17276722b8fdda78a271bc` / main、変更22・未追跡12の状態を保護し、旧ソースは再適用しない。core・schema・src・ホスト保存処理・manifest・lockfileは着手時と同じ。`git diff --check` の末尾空白2件は着手時のMGMTと工程表のユーザー差分に既に存在するため、勝手に削除していない。

| 今回の検証 | 結果・範囲 |
| --- | --- |
| `npm run check` | 19本番JS成功 |
| `npm test` | 116件成功、失敗・スキップなし。VS Code模擬APIの保存・編集・Undo境界・競合・SVGを含む |
| `npm run test:web` | 19件成功 |
| 共有UI／Web／新規DOM | 36件成功（12＋19＋5）。Web19件は追加計上しない |
| 新規実Chromium | 3操作群成功。実ダウンロードJSONの全座標と描画状態、倍率／カメラ中心、auto/circle、詳細／focus、ネイティブcapture喪失、A/B/C連続操作、パン、タブ／ページ復帰。VS Code本番UI・実アダプター・模擬拡張の保存／復元も確認 |
| 既存実Chromium | 8＋5＋7の20操作群成功。GUI／ID・複数所属／JSONC／設定保存と表示保存の独立管理／競合・権限・write/close/照合失敗／退避／390px／オフライン／CSP |
| ネイティブAPI | 実ファイル読込・拒否時保持は成功。OS pickerはAbortError、readwriteはdenied。今回のネイティブ表示書込成功は未確認 |

原コードを初回Dropboxハッシュに一致する隔離環境で検証すると、全座標保存不足、取得喪失後のdrag残留、VS Code側の未移動人物の復元差分でブラウザ3群が失敗した。修正版で同じ3群が成功。通常の連続ドラッグは原コードのLinux Chromiumでは成功し、利用者のWindows現象そのものは厳密には再現できていない。中断／取得喪失の実装上の原因まで再現し修正したという範囲で報告する。実機再確認を省略しない。

環境はLinux／Node v24.19.0／npm11.9.0／jsdom26.1.0／Playwright／Chromium Headless153.0.8010.0。検証専用の日本語フォントと依存はプロジェクト外。Webセキュリティを無効にする引数は除外して実行した。テスト用UI／注入した保存障害／模擬ハンドルと、実OS選択・Extension Hostを区別する。fontなしの初期キャプチャや不適切なfixtureの試行は採用せず、最終ログを根拠にする。

根拠ログ: `verification/stage6-fixes/` の `check.log`、`tests.log`、`test-web.log`、`dom.log`、`regression-browser-original.json`、`stage6-regression-browser-check.json`、`web-*-check-final.json`。配布物生成・内容照合は同ディレクトリの `build-web.log`、`package.log`、`artifact-contents.json`、`artifact-smoke.json`。変更明細にも保存先・バックアップ・判定を記録する。

再確認は報告書末尾の必須3項目（復元／直接保存後の復元／連続ドラッグとページ復帰）だけに絞る。実VS Codeは可能なら共有UIを確認する。下記各節は過去の検証記録として保持し、以前の「未受領／未反映」を現在の状態へ流用しない。

## 第6段階（2026-10-01 JST、実装・自動検証済み／実機確認待ち）

第5段階は利用者の通常保存・再読込・競合停止の報告を照合して2026-09-28 JSTに完了済み。開始時にDropbox現行82ソースを取得し、第5段階完了版27対象中25対象が一致、残るMGMTと工程表はユーザー更新であることを確認した。Git HEADは `e215aee59bc38acfbe17276722b8fdda78a271bc`。`.gitignore`、MGMT、工程表の未コミット差分と未追跡 `prompt/STAGE6_PROMPT.md` を保持した。

環境: Linux、Node.js v24.19.0、npm11.9.0、jsdom26.1.0、Playwright、Chromium Headless153.0.8010.0。テスト依存・日本語フォントはプロジェクト外。本番依存とlockfileは変更なし。コンテナーでの起動にはno-sandbox・no-zygote・single-process・SwiftShader等を用いた。Webセキュリティは無効化していない。公式Chrome151の起動は環境のProcessSingleton socket制限で失敗したため、検証用Headless153へ切り替えた。異なるブラウザで成功したと読み替えない。

| 検証 | 結果・確認範囲 |
| --- | --- |
| `npm run check` | 19本番JSの構文検査成功 |
| `npm test` | 116件成功、失敗・スキップなし。既存96＋表示データ20。VS Code保存・Undo境界・競合・ID参照・core回帰を含む |
| `npm run test:web` | 19件成功、失敗・スキップなし |
| 共有UI＋Web DOM | 31件成功（12＋19）。実表示の捕捉・往復、フォーム保持、独立保存状態、失敗、API非対応 |
| 既存実ブラウザ | `web-browser-check.js` 8操作群、`web-save-browser-check.js` 5操作群成功。実ポインター・描画・UTF-8設定ダウンロード・再読込・CSP。保存成功／障害は模擬ハンドル |
| 第6段階実ブラウザ | `web-view-browser-check.js` 7操作群成功。実配置・倍率・詳細の出力と組の復元、ID変更、同名設定リセット、既存保存と新規空／非空、競合・拒否・write／close／読戻し失敗、未反映入力保持、390px、非対応環境 |
| ネイティブ表示API | `web-view-native-check.js` 実ハンドル読込・同一性・権限確認と拒否時の実ファイル／配置／ダウンロード保持を確認。選択はテスト内CDPドロップで橋渡し。OS open/save pickerはAbortError、readwriteはdenied。**ネイティブ表示保存成功は未確認** |
| ホスト保護 | 同サイズ・BOM・空白等の生バイト競合、各読込／書込段階失敗、結果不明停止、取消、新規選択、保存中の変更、二重保存／切替拒否、古い読込・dispose、UTF-8・上限 |
| 設定と表示 | 本体／表示のターゲット・基準・未保存は独立。表示だけの読込は本体とフォームを保持。本体切替は同名でも表示を消し、ID変更／削除は配置へ追従。本体固定座標の変更を優先 |
| 保存範囲 | positions、camera、viewport、layout/configLayout、ui。検索・選択・未反映フォームは出力対象外。初期描画だけでは未保存にしない。ダウンロードでdirtyを解除しない |
| 通信・オフライン | file URL・offlineで、正常操作中のHTTP(S)要求／ページエラー0件。自動永続化・外部資産なし。CSPの意図的拒否試験は正常操作と区別 |
| ビルド・配布 | `npm run build:web`、`npm run package` を実行。Stage6名のWeb ZIP9ファイル／VSIXを検証済みソースとバイト照合。展開後の実ブラウザ起動・両ダウンロード・再読込、展開VSIX coreの解析／編集／表示往復を検証 |
| 反映補助 | 取得時82ソースのSHA-256を守るPowerShell補助。Linux/PowerShell7で確認のみ、反映、冪等再実行、ユーザー変更・新規衝突・payload破損・リンク・.git不足の拒否を検証。Windows5.1・Windows選択ダイアログは未確認 |

今回のコード・自動検証は完了。段階の最終受入は表示データのネイティブ直接保存・再読込・外部変更時の停止／内容保持の実機報告待ち。Windows/macOS・他ブラウザ、実VSIXインストール／Extension Host／実Undoは未確認。第5段階は完了のまま維持し、第7段階へはまだ進まない。手順は [STAGE6_ACCEPTANCE.md](docs/STAGE6_ACCEPTANCE.md)。実行ログは `verification/stage6/`、成果物・ハッシュ・Dropbox反映状況は [第6段階変更明細](change-details/character-relationship-chart-stage6-implementation-2026-10-01-ja.md)。

APIに原子的な比較付き保存はなく、最終比較とcloseの間の外部更新を完全には排除できない。設定と表示の同時保存取引もない。保存中は他のアプリから同じファイルへ書き込まない。実装は比較で検出できた更新を確定せず、結果不明で再送しない最小保護である。

### 第6段階の根拠ログと記録更新（2026-10-01 JST）

再開時に保存済みの第6段階ソースZIP・反映用ZIP・VSIXを回収し、ソース88ファイルが取得時82ソースの基準と更新manifestに一致すること、元の反映用payload49ファイルにハッシュ不一致がないことを確認した。以下は既存試験の原ログを照合した結果であり、今回それらの試験を再実行したという記録ではない。Web DOM19件は共有UI＋Web DOM31件に含まれるため、別の追加19件として数えない。

| 根拠（`verification/stage6/` からの相対パス） | 確認できる結果 | 区別する範囲 |
| --- | --- | --- |
| `check.log`、`unit.log` | 構文19ファイル、通常116件成功 | VS Codeの保存・Undo・競合は模擬API回帰を含む。実Extension Hostではない |
| `web-dom.log`、`shared-and-web-dom.log` | Web19件、共有UI込み31件成功、失敗・スキップ0 | ブラウザのOSファイル選択ではない |
| `web-browser-check.json`、`web-save-browser-check.json` | 既存8＋5操作群 | 入力・描画・ダウンロードは実Chromium、保存成功は模擬ハンドル |
| `web-view-browser-check.json` | 表示データ7操作群 | 保存・競合・故障は模擬ハンドル／注入した障害 |
| `web-view-native-check.json` | 実ハンドル読込・権限拒否と保持、HTTP(S)要求／ページエラー0 | open/save pickerはAbortError、書込権限はdenied。ネイティブ保存成功を示さない |
| `build-web.log`、`package.log`、`artifact-contents.json`、`artifact-smoke.json` | Web9ファイル、VSIX53ファイル、内容照合と展開後の動作 | VSIX実インストール・実Undoは未確認 |
| `updater-check.json`、`updater-check.log` | Linux／PowerShell7.4.19の11条件 | 当時のpayload47ファイルでの記録。最終配布49ファイルの全体件数とは別。Windows5.1／選択ダイアログは未確認 |

`native-view.json` と `web-native-file-check.json` は0バイトのため、成功・失敗の根拠に使わない。元のファイルは履歴として保持し、第6段階ネイティブAPIの判定には結果を含む `web-view-native-check.json` を使う。第5段階の実機完了報告は従来の節を正とする。

文書更新後の成果物・反映補助の照合は [検証記録の追記](change-details/character-relationship-chart-stage6-verification-2026-10-01-ja.md) に分けて記録する。ネイティブ表示保存の実機報告はまだなく、段階の完了判定は変更していない。Dropbox現行のREADME・MGMT・工程表は第5段階版で、第6段階ソース・記録は反映用成果物として提供する。

以下の各節は過去の検証時点の記録をそのまま保持する。現在の第6段階の判定は本節を参照する。

## 第5段階・完了判定（2026-09-28 13:32 JSTの利用者報告を反映）

「『保存』で元ファイルへ書き込み、そのファイルを開き直して編集内容が残ることも確認できましたか？」への選択肢1「はい、確認済み」に対し、利用者から「1だよ」と回答を受けた。通常のネイティブ直接保存と再読込を、利用者による実機確認済みとして追加した。先の外部変更警告・保存ボタン無効化、拡張機能／Web版の一般的な動作確認報告、および既存の自動試験結果を合わせて、**第5段階は完了**と判定する。

実機で確認した範囲は上記の操作に限る。OS・ブラウザ名／版数・起動方式、競合後の両ファイルの実内容を手作業で照合した結果、実Undo等の個別結果は未提示。競合・失敗時の内容保持とダウンロード内容は既存の自動試験・模擬ハンドルを使う実ブラウザ試験で検証している。これらを新たな実機成功として扱わない。Headless環境でネイティブ書込が拒否された過去の結果も保持する。

今回は文書の完了状態と次工程案内を更新する。実行コード・依存・版数は変更せず、READMEを含むWeb ZIPとVSIXを `stage5-completed` 名で再生成・照合する。初回の必須コマンド成功記録は下記に残し、今回はビルド・パッケージ生成と配布物照合を実施する。詳細な結果とハッシュは [完了記録](change-details/character-relationship-chart-stage5-completed-2026-09-28-ja.md) に記録する。

以下の保留・未確認という判定は、それぞれの検証時点の過去記録。現在の判定は本節を参照する。第6段階は未着手で、対象ソースへの第5段階反映確認後に開始可能。

## 第5段階・利用者からの実機報告（2026-09-28 JST、追記）

初回の自動試験とは別の記録。利用者から「拡張機能とWeb版をチェックしたよ。問題ないと思う」と報告があり、続いて、元ファイルを外部アプリで変更してからWeb版で保存すると、外部変更の警告が表示され「保存」がグレーアウトしたとの具体的な報告を受けた。

- **利用者の実機で確認済み**: 外部変更の検知、上書き停止の案内、保存ボタンの無効化。競合後に直接保存を止める意図した動作と一致するため、この報告を理由とするコード変更は不要。
- **まだ個別の結果を受け取っていない**: 通常の直接保存成功と保存後の元ファイル再読込、競合後に元ファイルとWeb側の編集が両方残ることの実内容確認、競合後のダウンロード内容確認。警告文が表示された事実だけで、これらも実機で確認済みとは扱わない。
- OS・ブラウザ名／版数・起動方式・使用した配布物のパスは未提示。拡張機能の一般的な動作確認報告を、個別の実Undo試験等の成功へ読み替えない。

本追記では実行コード・依存・既存配布物を変更せず、管理表・工程表・実機確認文書を更新した。下記の初回試験記録は保持し、今回改めてnpm系列の試験を実行したとは扱わない。第5段階は「実装済み・実機確認一部済み」、完了判定は保留。第6段階には着手していない。

詳細: [実機報告の追記](change-details/character-relationship-chart-stage5-user-check-2026-09-28-ja.md)。

## 第5段階（2026-09-28 JST、実装済み・実機確認待ち）

今回取得したDropboxの72ソースファイルを基準に実装・検証した。Git基準は `c681271e907da7aa6b6fe6dc9e8d3b916937054d`。着手時の未コミット `MGMT.md` と未追跡 `docs/PROCESS_CHART.md` を保持した。第4段階以前の記録は以下にそのまま残す。

環境: Linux、Node.js v24.19.0、npm 11.9.0、jsdom 26.1.0、Playwright、Chromium Headless 153.0.8010.0。依存・lockfileは変更なし。ブラウザ起動はroot実行用のno-sandboxとdisable-dev-shm-usageのみを追加し、Webセキュリティを無効化していない。

| 検証 | 今回の結果・範囲 |
| --- | --- |
| `npm run check` | 新しいfile-access.jsを含む19ファイルで成功 |
| `npm test` | 96件成功、失敗・スキップなし。既存80件＋保存保護16件。VS Code保存・WorkspaceEdit/Undo境界・競合・GUIの模擬API回帰を含む |
| `npm run test:web` | 13件成功、失敗・スキップなし |
| `node --test test/ui-dom-check.js test/web-dom-check.js` | 25件成功（共通UI12＋Web13）。フォーム保持、保存状態、API非対応、競合・拒否・失敗を含む |
| `node test/web-browser-check.js` | 8操作群成功。既存GUI編集・ダウンロード・再読込・390px表示・オフライン・CSPを確認 |
| `node test/web-save-browser-check.js` | 5操作群成功。実ブラウザGUIを模擬ハンドルへ接続し、全編集種・参照・複数所属・成功・競合・失敗・未反映入力保持・実ダウンロードを確認 |
| `node test/web-native-file-check.js` | ネイティブ実ファイル読込成功。pickerはAbortError、書込権限denied。保存拒否時に元ファイル・図・反映済み編集・ダウンロードを保持。**ネイティブ保存成功は未確認** |
| 比較・失敗保護 | 同じサイズ／時刻でも全バイト変更を検出。コメント・空白・BOM変更、create/write中の外部更新、各再読込失敗、write/close/abort失敗・保存後不一致を確認。結果不明は停止し自動再送なし |
| UTF-8・JSONC | 模擬保存結果を再読込し、コメント・CRLF・タブ・BOM・日本語を確認。人物／グループID参照・複数所属・全体設定・関係編集を維持 |
| 並行操作 | 保存中の追加反映は未保存を維持。二重保存・設定切替はキューに積まず拒否。取消・失敗・表示データだけの読込では保存先と基準を維持 |
| 通信・オフライン | 既存と追加UI試験で通常操作中のHTTP(S)要求0件。file URL、ネットワークoffline設定で実行。永続化・表示データ保存は製品に追加なし |
| ビルド・配布 | WebビルドとVSIX生成を実行。配布物の全内容と検証済みソースの対応を確認。名称・ハッシュは第5段階変更明細を参照 |
| 展開後の配布物 | 第5段階Web ZIPを別フォルダーへ展開し、オフライン起動・6人物・GUI編集・実UTF-8ダウンロードと再解析を確認。HTTP(S)要求・ページエラー0件。展開VSIXのcoreで6人物・8経路を確認 |
| 反映用パッケージ | 更新前72ファイルと更新後のSHA-256を照合するローカル補助スクリプトを同梱。Linux/Nodeで未変更確認、反映、再実行、既存変更・新規ファイル衝突・破損・リンク先変更の拒否を検証。Windows上の補助スクリプト実行は未確認 |

現在の判定は「実装済み・実機確認待ち」。Headlessの模擬ハンドル試験を、OS選択UIやネイティブ書込成功の代わりにはしない。Windows/macOS、他ブラウザ、実VS Codeインストール・Extension Host・実Undoも未確認。実機手順は [STAGE5_ACCEPTANCE.md](docs/STAGE5_ACCEPTANCE.md)。少なくともネイティブ直接保存・再読込・外部変更時の停止を確認するまでMGMTの第5段階は未完了とし、第6段階へ移行しない。

最終比較とcloseの間に外部アプリが変更する場合は、ブラウザAPIに原子的な比較付き置換がないため完全排他を保証できない。close後にも検証するが、上書き前のデータを回復できる保証ではない。保存操作中は他アプリから同じファイルを書き込まない。今回の競合保護は保存前に検出できた外部変更を上書きしないための最小保護であり、共同編集・常時監視ではない。

詳細は [第5段階変更明細](change-details/character-relationship-chart-stage5-implementation-ja.md)。


## 第4段階・最終反映確認（2026-09-27 JST）

中断していた反映作業を再開し、Dropbox上の実行コードを取得・照合して `npm run check`、通常80件、DOM22件を再実行し、すべて成功した。`npm run build:web` の9ファイルは保存済みのWeb版ZIPとバイト一致した。実ブラウザの確認は下記2026-09-24の記録を維持し、今回の再開では再実行していない。

中断中の `README.md` のクレジット更新と `MGMT.md` の課題追記を保持した。`npm run package` で最新READMEを同梱し直したVSIXは53ファイルで、初回第4段階版との違いは `extension/readme.md` のクレジットだけ。ほかの52ファイルはバイト一致する。実行コード、版数、依存・データ形式は維持した。以下が最終配布物であり、後段の2026-09-24のハッシュは初回検証時の記録。

| File | Bytes | SHA-256 |
| --- | ---: | --- |
| `dist/character-relationship-chart-web-stage4.zip` | 49853 | `6757a5422c8ff57c951e136c938425060f10101d8158ce950baa0527742222d1` |
| `dist/character-relationship-chart-stage4.vsix` | 424926 | `759a7b88001058f044a30f6ec5b6a5c23713f884b1692b0f80a0c77577860693` |

反映一覧・検証の区別・利用手順・復元方法は [第4段階の反映記録](change-details/character-relationship-chart-stage4-applied-ja.md) を参照。実VS Code・実Undo、Windows・macOS・Firefox・Safariは引き続き未確認。

## Web版転用・第4段階（2026-09-24 UTC）

対象: 既存の共有エディターと `packages/core/edit.js` をWebホストへ接続し、人物・グループ・関係・全体設定のGUI編集と、反映済みJSONCのUTF-8ダウンロードに対応した版。直接上書き・表示データ保存・永続保存・外部競合管理・Web独自Undo/Redo・本格再編は対象外。反映記録は [stage4-applied-ja.md](change-details/character-relationship-chart-stage4-applied-ja.md)。

環境: Linux、Node.js v24.19.0、npm 11.9.0。第3段階と同じlockfile・依存を利用し、新規依存の追加なし。jsdom 26.1.0、Playwright、Chromium、日本語フォントは検証専用の別フォルダー。データ形式、版数、拡張ID、共通コア実装、VS Codeアダプターは変更なし。

| 項目 | 第4段階の結果 |
| --- | --- |
| 構文 | `npm run check` 成功、実行・ビルド用18ファイル |
| 通常テスト | `npm test` 80件成功、失敗・スキップなし。VS Code等の既存66件＋Webホスト14件 |
| DOM | VS Code UI 12件＋Web実配布物10件、計22件成功、失敗・スキップなし |
| GUI操作 | 人物・グループ・関係の追加・変更・削除、タイトル・説明の追加・変更・空欄による削除、複数所属、人物・グループID変更時の参照追従、人物削除時の関係削除、グループ削除時の所属解除 |
| JSONC | 共通coreを使用し、変更対象外のコメント・CRLF・タブを検証。全体設定だけの編集では別の人物の整形を維持。配列へ追加すると隣接範囲が整形される既存挙動も確認し、完全なバイト維持とは扱わない |
| 設定ダウンロード | `.jsonc` / `.json` の元名、UTF-8、日本語、再読込後の同一モデルを確認。ホストへ直接渡したBOMも維持するが、実FileReaderによるUTF-8のBOM除去は別の挙動 |
| 失敗・入力保持 | 重複ID・不明な参照・過大な操作・古いフォーム版を拒否し、直前の有効な設定を維持。不正ファイルを開いても現在のGUI編集を継続。Blob URL生成失敗後の図・フォーム保持と再試行、未反映入力・編集済み設定の破棄取消を確認 |
| 読込順序 | 成功した編集で古い未完了読込を無効化。表示データだけの読込では編集文字列と文書版を維持 |
| 表示回帰 | クリックとドラッグの区別、詳細・選択・検索・ズーム・配置切替・対応表示データ・リセット・図だけ表示・全エッジ線より前のラベルを維持。人物ID変更時の一時配置・選択引継ぎも確認 |
| 実ブラウザ | Chromium Headless 153.0.8010.0で8操作群が成功。実GUI操作・不正入力・生成失敗からの再試行、実際のダウンロードファイルを再読込して再出力したバイト列の一致を確認 |
| 画面 | 1280×800と390×780の編集画面を目視確認。狭い編集一覧の追加ボタン・長い項目名をWeb側で折り返し、入力欄へのはみ出しを解消 |
| 通信・CSP | 通常操作でHTTP(S)要求0件。ストレージ・直接書込APIへの呼出しなし。CSPのインラインスクリプトと接続拒否を実ブラウザで確認し、Webセキュリティを無効化していない |

| 配布物 | バイト数 | SHA-256 |
| --- | ---: | --- |
| `dist/character-relationship-chart-web-stage4.zip` | 49853 | `6757a5422c8ff57c951e136c938425060f10101d8158ce950baa0527742222d1` |
| `dist/character-relationship-chart-stage4.vsix` | 424877 | `2fd3c2f2160ac634937cf8a2fce7a2b8c42701d1845caa2fe7ae8ba992ff335f` |

`npm run package` 成功。VSIXは53ファイル、Web版ZIPは9ファイル。実行コードと検証済みソース、ZIPとビルド生成物をバイト照合した。VSIXはcore・実行依存・LICENSEを含み、Web固有ファイル・ビルドツール・テスト・管理文書を除外する。別の場所へ展開したVSIXの解析と8本の経路計算、Web版ZIPのオフライン起動・GUI編集・実ダウンロードも確認した。

元ファイルへの上書き、`.view.json` 出力、ブラウザ永続保存、独自Undo、外部ファイル競合管理のコードは追加していない。ダウンロード開始では利用者の保存完了を判定できないため、編集済み状態を解除しない。別設定を開く前の確認はダウンロード後も行う。ページ離脱の警告はブラウザ依存であり、永続保存や常時表示の保証はない。

実ブラウザの取得は前段階の検証用パッケージから再展開した。フォント展開時の権限エラーは実行ファイルとは分離し、検証用日本語フォントで表示を確認した。ブラウザ試験の破棄確認はFileReader完了後に現れるため、確認応答の完了を待つよう試験側を修正した。最終結果は上記のとおり。

未確認: デスクトップ版VS Codeへの実インストール、実際のExtension HostとUndo、Windows・macOS・Firefox・Safari。VS Codeは模擬APIとDOM回帰まで。キャッシュ復帰はpersisted pagehideイベント発火後の動作確認であり、実際の履歴移動を使うBFCache試験ではない。再実行手順は [開発ガイド](docs/DEVELOPMENT.md)、利用手順は [Web版README](web/README-ja.md) を参照。

## Web版転用・第3段階（2026-09-24 UTC）

対象: 共通コアと共有UIを使う読取専用Web版。保存・編集・Undo・競合管理・本格的なディレクトリ再編は対象外。ホストの提供機能に合わせてUIを制御し、VS Code側は従来の機能を維持する。反映記録は [stage3-applied.md](change-details/character-relationship-chart-stage3-applied.md)。

環境: Linux、Node.js v24.19.0、npm 11.9.0。新しい作業用コピーに依存を導入し、開発用esbuild 0.28.2だけを追加。本番jsonc-parser 3.3.1と既存依存の版数は維持した。jsdom 26.1.0、Playwright、Chromiumは検証専用の別フォルダーを使用。

| 項目 | 第3段階の結果 |
| --- | --- |
| 構文 | `npm run check` 成功。既存15＋Web・ビルド3の計18ファイル |
| 通常テスト | `npm test` 73件成功（第2段階66＋Webホスト7）、失敗・スキップなし |
| DOMテスト | VS Code版12件＋Web配布物6件、計18件成功、失敗・スキップなし |
| Webホスト | JSONC・BOM・表示データ、サイズ上限、不正入力・読込失敗時の保持、複数入力の一括検証、最後の読込要求だけの反映、購読解除・解放を検証 |
| Webの実配布コード | 一時出力したHTML・CSS・バンドルをfile URLからjsdomで読み、実FileReaderで入力を検証。VS Code API、編集処理、ネット通信、ブラウザ保存、ダウンロードAPIを使用しないことを確認 |
| 実ブラウザ | LinuxのChromium Headless 153.0.8010.0でオフライン起動。6人・8関係のサンプル、実ポインターでのドラッグとクリック、検索、詳細、ズームを確認 |
| ファイル操作 | ブラウザのファイル入力で任意名のJSONCと対応する表示データを読込。配置・カメラの復元、不正入力での保持、ドロップ、キャッシュ復帰相当のイベント後の読込、再読込でのサンプル復帰を確認 |
| 表示 | 1280×800と390×780でキャプチャを目視確認。日本語、詳細欄、図だけ表示、狭い画面で横方向にはみ出さないことを確認 |
| 通信・CSP | 通常操作中のHTTP(S)要求は0件。CSPでインラインスクリプトと接続が拒否されることをブラウザの違反イベントで確認。Webセキュリティを無効化するフラグは使用していない |
| Web配布 | `npm run build:web` 成功。ZIPは9ファイル。全エントリーが生成物と一致し、別の場所へ展開したZIPのindex.htmlでもオフライン起動を確認 |
| VSIX | `npm run package` 成功。53ファイル。実行コードと検証したソースが一致し、Web固有ファイル・ビルドツール・テストを除外。展開後のコアで解析・8本の経路計算も成功 |
| 互換性 | 共通コア5実装ファイルは第2段階と内容一致。データ形式、拡張ID・表示名・版数、本番依存の版数は変更なし |

| 配布物 | バイト数 | SHA-256 |
| --- | ---: | --- |
| `dist/character-relationship-chart-web-stage3.zip` | 41987 | `3eef71bcfed97559d1c38e4e2c2f4b089e32e0c5af6532352b1bf5250180adf5` |
| `dist/character-relationship-chart-stage3.vsix` | 423927 | `16007fb105a97f2296d228016be24bfbf1c62f0d8af5ba09b71538adfc444704` |

最初のWeb起動検証ではjsonc-parserのUMD入口にある動的requireが見つかったため、ビルドを公開ESM入口の選択に修正し、配布物の再検証に成功した。Playwright標準のブラウザ取得は破損したアーカイブで失敗したため、検証専用の別配布Chromiumを使用した。これらの検証用依存とフォントは配布物に含めていない。

未確認: Windows・macOS・Firefox・Safari、デスクトップ版VS Codeの実インストールとExtension Host・Undo。ブラウザの検証はLinuxの上記Chromiumであり、全OS・全ブラウザの動作確認ではない。VS Code側は既存の模擬API・DOM回帰検証まで。再実行方法は [開発ガイド](docs/DEVELOPMENT.md)、利用方法は [Web版README](web/README-ja.md) を参照。

## Web版転用・第2段階（2026-09-24 UTC）

対象: 第1段階のホスト境界を維持し、解析・編集・描画計算・表示データ検証を `packages/core` へ分離した版。拡張ID・表示名・版数、設定と表示データの形式、本番依存・lockfileは変更していない。クリックとドラッグの区別、エッジラベルの描画順も修正した。Dropboxへの反映記録は [stage2-applied.md](change-details/character-relationship-chart-stage2-applied.md) に記載する。

環境: Linux、Node.js v24.19.0、npm 11.9.0。第1段階と同じ固定済み依存を使用し、DOM検証用のjsdom 26.1.0はプロジェクト外に配置した。

| 項目 | 第2段階の結果 |
| --- | --- |
| 構文 | `npm run check` 成功。本番JavaScript15ファイル |
| 通常テスト | `npm test` 66件成功（第1段階61＋共通コア4＋既存表示ファイルの上限検証1）、失敗・スキップなし |
| 共通コア | 実際の `jsonc-parser` を含む依存グラフを、Node組込み・`process`・`Buffer`・DOM・VS Code APIのないVMで実行。設定の解析・編集、表示データの往復、描画計算を検証 |
| 共通描画スクリプト | CommonJSもDOMもない環境で `globalThis.RelationsGraph` として読み込めることを確認 |
| VS Code境界 | 実extension.jsと模擬VS Code APIでコアのリソース許可とスクリプト読込順を確認。既存の保存・競合・GUI編集・ID変更のテストも継続成功 |
| 表示データ | 厳密JSON、BOM、200,000文字上限、不明フィールド、特殊なキー、旧状態の検証を確認。上限を超えた既存表示ファイルは移行時にも保護し、旧保存状態を削除しない |
| DOM検証 | `test/ui-dom-check.js` 12件成功（第1段階7＋今回5）、失敗・スキップなし |
| ノード操作 | ドラッグで詳細を開かず、既存の選択も維持。移動後の保存・再読込、後続クリック、移動判定のしきい値以内のクリック、Enter/Space、`pointercancel` を検証 |
| ラベル表示 | ラベルと背景が全エッジ線の後に描画されるDOM順を確認。クリック、キーボード選択、選択の強調、検索、ドラッグ後の再描画も確認 |
| SVG出力 | XMLとして再解析でき、全エッジ線→全ラベル→ノードの順と矢印マーカーの参照を保つことを確認。重複した名前空間宣言も解消 |
| プレビュー配信 | `/vscode` と `/standalone` の2ページ・13アセットをHTTPで取得。共有描画スクリプトの内容と、standalone画面にVS Codeアダプターが含まれないことを確認 |
| VSIX | `npm run package` 成功。53ファイル、422,390バイト。実行コードとローカルソースの一致、共通コア・実行時依存・LICENSEの同梱、テスト・管理文書・変更記録・バックアップの除外を確認 |
| 配布物の動作 | 展開したVSIXから実コアを読み込み、実サンプルの解析・編集・表示データの往復・8本の経路計算、Webviewの参照先とラベル層を確認 |
| 移動した処理 | 設定解析・JSONC編集・描画計算の各実装、および表示データ正規化・エンコードの既存関数は、第1段階からの内容一致を確認 |

VSIX: `dist/character-relationship-chart-stage2.vsix`。SHA-256: `c9216e831f1c87dee31378c6724bfcf6634c1740a8c8b53ba27e36d0fcf25215`。拡張IDは `local.character-relationship-chart`、表示名は `Character Relationship Chart`、版数は `0.1.0`。

実ブラウザのエンジンとデスクトップ版VS Code本体が実行環境にないため、今回の検証はDOM・模擬API・配布物のコード実行まで。実ポインター入力、画面の見た目・テーマ・CSPの適用、VSIX実インストール、Extension Host、Undo、OS別動作は未確認。DOM検証では画面寸法、ポインターキャプチャ、一部描画タイミングを模擬している。末尾の実機確認手順を継続して使う。

独立Web版の起動・ファイル保存は後続段階の対象。検証の再実行方法は [開発ガイド](docs/DEVELOPMENT.md)、コアの契約は [日本語README](packages/core/README-ja.md) を参照。

## Web版転用・第1段階（2026-09-23 UTC）

対象: 0.1.0を基にしたUI/VS Code境界分離版。拡張ID・表示名・版数、データ形式は変更していない。作業用コピーで実装・検証し、更新ファイルとVSIXを生成。以下は直接反映前に取得した検証結果。commit/push、公開は行っていない。Dropboxへの反映記録は [stage1-applied.md](dist/character-relationship-chart-stage1-applied.md) に記載する。

環境: Linux、Node.js v24.19.0、npm 11.9.0。Dropboxの現行ソースはダウンロード時にサイズと内容ハッシュを検証して取得した。

| 項目 | 今回の結果 |
| --- | --- |
| 変更前の基準 | 既存54テスト成功 |
| 依存導入 | lockfileを維持して `npm ci --ignore-scripts` 成功 |
| 構文 | `npm run check` 成功。本番JavaScript10ファイル |
| 通常テスト | `npm test` 61件成功（既存54＋境界7）、失敗・スキップなし |
| 境界 | API取得・旧状態消去をアダプターへ隔離。通信順、購読解除、非同期応答の対応付け、破棄時の未完了要求を検証 |
| 拡張との接続 | 実アダプター＋実extension.js＋模擬VS Code APIでGUI編集・人物ID変更と配置引継ぎ・版競合・保存失敗・SVG保存を検証 |
| DOM検証 | jsdom 26.1.0の追加7件成功。VS Code APIなしのホスト注入、描画・編集、コメント保持、配置保存/再読込、設定を開く操作、SVG生成、入力保持、古い保存応答、新しい外部変更、不正設定・不正メッセージ・HTML文字列を確認 |
| 依存関係 | 本番の依存・lockfileは変更なし。jsdomは検証用の別フォルダへ導入し、VSIXに含めない |
| VSIX | `npm run package` 成功。共有HTML、新しいアダプター・起動スクリプト・テーマCSS、jsonc-parserとLICENSEを含む。開発テスト・管理文書・バックアップを除外 |
| 維持した処理 | `src/extension.js`、`storage.js`、`config.js`、`edit.js`、`media/graph.js`、Schema、サンプルは取得時から変更していない |

実ブラウザによる画面確認は、提供されたブラウザがローカル検証URLを `ERR_BLOCKED_BY_CLIENT` で拒否したため未実施。ローカルChromiumの起動試行もプロセスが終了した。DOM検証では画面サイズ・ResizeObserver・ダイアログ・一部描画タイミングを模擬しているため、見た目、ドラッグの実操作、明暗テーマの色、CSPの実ブラウザでの適用を確認したとは扱わない。

実際のVS Code本体がないため、VSIX実インストール、Extension Host、Undo、OS別動作は未確認。末尾の実機確認手順を継続して使う。独立Web製品版は未実装。検証用画面とDOM検証の再実行方法は [開発ガイド](docs/DEVELOPMENT.md) を参照。

## 以下は公開準備時の記録（今回の再実行結果とは別）

対象: Character Relationship Chart 0.1.0（2026-09-23）。Linux、Node.js v24.19.0、npm 11.9.0で確認。

## この版で確認したこと

| 項目 | 結果・範囲 |
| --- | --- |
| クリーン導入 | 公開対象31ファイルのみを別ディレクトリへ展開し、既存node_modulesやGitメタデータなしで `npm ci` →構文検査→54テスト→VSIX作成に成功 |
| JavaScript構文 | `npm run check` 成功（src／mediaの8ファイル） |
| 既存の自動テスト | `npm test` 54件成功、失敗・スキップなし |
| テスト内訳 | 設定14、JSONC編集7、VS Code模擬API12、描画計算12、保存9 |
| 実ファイルの読み書き | 別の一時フォルダへサンプルを保存し、人物ID・複数所属の変更、関係参照の追従、コメント保持を確認 |
| 配置データの保存 | 本番のcreateStorageへ実ファイルAPIを渡し、書込・再読込・別名／別フォルダへの移動後の復元を確認 |
| 保存競合 | 外部で書き換えた表示ファイルを保護し、古い状態での上書きを拒否 |
| サンプルと描画計算 | 6人物・4グループ・8関係の読込と8本の経路計算が成功 |
| VSIX | `npm run package` 成功。実行時依存・サンプル・Schema・GUIスクリプト・第三者LICENSEを同梱 |
| 公開範囲 | 整備用バックアップは新形式 `backup-YYYY-MM-DD-NN` に統一し、新旧両形式がGitで除外。VSIXにもバックアップ・verification・開発テスト・個人用フォルダなし |
| 内容の確認 | 公開対象ソースと新しいソースZIP・VSIXの内容・ファイル名に、廃止した個人用名称がないことを大文字小文字を区別せず確認 |
| Git履歴 | 初回公開準備時の調査では初回コミット前。今回もcommit・pushは実行していない |

VS Code模擬APIのテストは実際のExtension HostやWindowsのGUIを実行するテストではありません。描画計算の成功も画面の見た目を保証するものではありません。

## バックアップ規則更新の確認

- 既存13バックアップは内容を変えずに新形式へ改名。更新前ファイルは同じ場所へ新形式・未使用の連番で保存。
- 通常ファイル・拡張子なしファイル・複数ドットのファイル・サブフォルダの除外を確認。
- 公開対象31ファイルを維持し、再生成したソースZIPとVSIXにバックアップが含まれないことを確認。
- 保存処理の既存テストは新旧のバックアップ名を検出するよう判定を更新。

## 0.1.0の表示名・バージョン・識別子の確認

- manifestで公開する全コマンドと実際の登録先、activationEventsとWebview登録先、診断名とパッケージ名を既存の模擬APIテストで照合。
- 新IDのコマンドからサンプル読込・図データ生成・GUI編集・SVG保存・既存 `.view.json` の読込／保存を検証。
- package.jsonとlockfileのプロジェクト版数、VSIXの版数がすべて `0.1.0` であることを確認。
- コマンドカテゴリ・Webviewタイトル・診断表示・Schema・開発用起動設定・説明文の公開名称を照合。
- 新VSIXのID `local.character-relationship-chart`、表示名「Character Relationship Chart」、バージョン0.1.0を展開して確認。
- 更新前のソース・配布物はバックアップとして保存し、公開対象と文字列検査の対象から除外。
- 旧ID側の内部保存データを新IDが自動で引き継ぐことは想定しない。切り替え前に旧版で表示ファイルへ保存する手順をREADMEへ記載。

## 未確認と理由

- デスクトップ版VS Code本体が実行環境にないため、VSIXの実インストール・F5起動・右クリックメニュー・Undoを未確認。
- ブラウザでWebviewを確認しようとしたが、ローカルファイルの表示がブラウザのセキュリティポリシーで拒否されたため、現行版のGUI操作・見た目・CSPの実ブラウザ検証は未実施。
- Windows、macOS、Remote／仮想ワークスペースでの実機試験は未実施。manifestの対応宣言と実機検証結果を区別する。
- 旧 `verification/1.2/` の画像・記録は今回の検証証拠として流用せず、公開対象から除外した。

現行版の画面例は [docs/images/README.md](docs/images/README.md) の手順で追加できます。

## 実機での最終確認

1. 開発版がある場合はREADMEの切り替え手順で表示データを保存し、必要に応じて無効化またはアンインストールしてから0.1.0のVSIXをインストールする。
2. 「Character Relationship Chart: サンプル設定を作成」で作業フォルダへ保存し、図が表示されることを確認する。
3. 任意名の `.jsonc` と従来の `.relations.json` で右クリックから図を開く。
4. GUIで人物・グループ・関係を追加・変更・削除する。複数所属、ID変更時の参照追従、セットの直線／曲線変更を確認する。
5. 設定を開いてコメント保持を確認し、Undo→保存→表示更新を確認する。
6. 人物をクリックすると詳細が開き、ドラッグでは詳細が開かず既存の選択も変わらないことを確認する。拡大縮小し、隣の `.view.json` を確認する。図を閉じて開き直し、配置が復元されることを確認する。
7. 両ファイルを別フォルダへコピーして開く。表示中の設定をVS Codeで改名し、表示ファイルも追従することを確認する。
8. 他のエディターで設定・表示データを変更し、競合時の上書き停止を確認する。
9. SVG保存、検索、図だけ表示、狭い画面と明暗テーマを確認する。複数のエッジがラベル位置を横切る配置でも、全ラベルとその背景が全エッジ線より前に描画されることを画面と保存SVGで確認する。
10. 表示ファイルが壊れている場合、設定エラーの場合、書き込み権限がない場合に元データや未保存入力が失われないことを確認する。
