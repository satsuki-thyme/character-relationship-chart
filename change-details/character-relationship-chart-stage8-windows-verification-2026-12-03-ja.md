# 第8段階の引き継ぎとWindows追加検証

2026-12-03 JST。**第8段階は実装・検証済み／実機確認待ち。** 第1〜7段階は正式完了。第9段階は未着手。

## 引き継ぎと配布物

- 共通のsources、外部記憶、IDAD、管理用AGENTSとローカルAGENTSを確認した。プロジェクトのAGENTSと管理用AGENTSはSHA-256一致。ルートの日本語案内は`README.md`にあり、単独のルート`README-ja.md`は存在しない。Web版の英語・日本語案内は`web/`にある。
- 作業開始時は`main`の作業ツリー・ステージとも差分なし。HEAD・追跡参照・GitHubの`main`を照合し、`938f935d6dce7ae601a8aab64a00d271684eec3f`で一致した。第8段階の実装コミット`feaca97`からの差分は`.gitignore`の1行だった。
- `dist/character-relationship-chart-web-stage8-2026-10-10.zip` のSHA-256は `1f44380f54c48ede51cba0017896e02a14bd2081205869164c062a52fa135b02`。Webの9ファイルのうち、HTMLは共有HTMLを組み込んだ結果、CSS・文書・ライセンス・サンプルは対応する現行ファイルと一致。`app.js`は同一ZIPに対する10月の独立ビルド一致を再利用した。
- `dist/character-relationship-chart-stage8-2026-10-10.vsix` のSHA-256は `30d81f962b30076f6da6820865d9de05e4fa9abde3dd6ff2398bc794ce8a8f24`。53ファイルのうち現行対応ファイル50件はバイト一致、READMEの差分はリンク変換。残る2件はVSIXメタデータ。manifestは`local.character-relationship-chart@0.1.0`、VS Codeエンジン`^1.85.0`、実行時依存`jsonc-parser@3.3.1`。起動コマンド、編集・保存・描画資産、Schema、サンプルを照合した。
- `dist/character-relationship-chart-stage8-2026-10-10-SHA256SUMS.txt` の記載は両配布物と一致し、一覧ファイル自身も前回記録のSHA-256と一致した。`dist/character-relationship-chart-stage8-verification-2026-10-10.zip` 内の `verification/stage8/` を展開して10月の検証資料を確認した。その時点のNode 136件、DOM 46件、実Chromium 41操作群は[当時の記録](character-relationship-chart-stage8-implementation-2026-10-10-ja.md)に帰属し、今回の件数に加えていない。

## Windows追加検証

- Windows 26H2（ビルド26300.10075）、Chrome 158.0.8127.37、VS Code 1.148.0（`661626d0e72f97806550790a98fb87116c9db825`）。PATHに独立したNode.js/npmは見つからなかった。現行SVGホスト試験はVS Code内蔵Node 24.22.1で実行し4件合格。
- 展開ZIPを使ったオフラインChromeで確認1〜3が合格。日本語・線・矢印・全体配置、検索やズーム後のSVG、GUI変更とUndo/Redo、二つのダウンロードと再読込、320／390／768 pxとキーボード、閉じる操作の取消を実画面で操作した。ダウンロードの中止はブラウザ制御（DevTools Protocol）で発生させ、図・履歴を比較して再試行した。HTTP(S)要求・ページ例外は0件。
- 指定VSIXを隔離したVS Codeに導入し、Windowリロード、GUI編集、設定テキストタブのUndoと保存、人物移動と配置復元、図全体のSVG出力を実Extension Hostで確認した。GUIのタイトル変更がコメント・整形を保持して保存され、設定テキストタブでCtrl+Z→Ctrl+Sするとファイルのバイト列が元に戻った。人物をドラッグすると、6人分の座標が別の表示ファイルに自動保存された。図を閉じて開き直し、6人の座標が一致した。VS Codeの簡易保存ダイアログ経由で書いたSVGに6人・8関係・矢印・日本語・現在の座標が含まれた。導入先51ファイルを指定VSIXと照合し、manifestはインストーラーの付加情報を除く全項目、残り50ファイルはバイト一致を確認した。
- 利用者による操作、Chromeの保存先／ダウンロード画面での手動中止、Windowsネイティブの保存ダイアログ、他OS・ブラウザは未確認。利用者の4項目の報告と指定VSIX導入・Windowリロードの確認で正式完了を判定する。
- 初期の自動操作では配置ファイルの待機がタイムアウトした。相関図タブへポインター操作で戻り、「全体」による配置保存を待ってからドラッグする手順で再試験し、自動保存と復元が通った。原因は未特定。
- 相関図を開いたまま検証用VS Codeを終了すると、拡張の診断コレクションを破棄済みの状態で参照したエラーがExtension Hostログに残った。ウィンドウ終了時のログで、今回の図の開閉・再読込および設定・配置・SVGの照合は通った。
- 原ログはローカルの`verification/stage8/2026-12-03-windows/`に保存した。隔離プロセスでのWindows権限エラーは通常権限による試験起動で解消した。製品コードの修正と配布物の再生成は発生しなかった。

## 文書とバックアップ

| 更新した文書 | 同じディレクトリの元ファイル |
| --- | --- |
| `MGMT.md` | `MGMT.backup-2026-12-03-01.md` |
| `docs/PROCESS_CHART.md` | `docs/PROCESS_CHART.backup-2026-12-03-01.md` |
| `docs/STAGE8_ACCEPTANCE.md` | `docs/STAGE8_ACCEPTANCE.backup-2026-12-03-01.md` |
| `docs/STAGE8_PHYSICAL_DEVICE_CHECK.md` | `docs/STAGE8_PHYSICAL_DEVICE_CHECK.backup-2026-12-03-01.md` |
| `TESTING.md` | `TESTING.backup-2026-12-03-01.md` |

この変更明細は新規。利用者記入票の結果・環境欄は利用者用に空欄のまま保持した。次は[受入確認](../docs/STAGE8_ACCEPTANCE.md)の4項目と導入記録を受領し、[照合用指示](../docs/STAGE8_ACCEPTANCE_PROMPT.md)を標準推論で実行する。第9段階は正式受入と利用者の開始指示を条件とし、[構成整理の実行用指示](../docs/STAGE9_PROMPT.md)を高推論で使う。
