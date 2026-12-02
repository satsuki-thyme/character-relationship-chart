# 第8段階の正式受入と完了記録

2026-12-03 JSTに第8段階を正式完了。利用者が同日、Codexの代理実施とその記録を受入証拠として認めた。指定Web ZIPの利用、指定VSIXの導入・導入後の `Developer: Reload Window`、必須確認1〜4をすべて合格とした。環境・実施者・個別結果は [実機確認・記入票](../docs/STAGE8_PHYSICAL_DEVICE_CHECK.md)。

## 照合結果

- Windows 26H2（ビルド26300.10075）。新旧のWeb操作は隔離したChrome 158.0.8127.37。既存のVS Code操作は隔離した1.148.0、Windows標準保存ダイアログの追加操作は隔離した1.149.0の実Extension Host。それぞれサンプルまたは確認用コピーを使用した。
- 指定物を再ハッシュし、Web ZIP `1f44380f54c48ede51cba0017896e02a14bd2081205869164c062a52fa135b02` とVSIX `30d81f962b30076f6da6820865d9de05e4fa9abde3dd6ff2398bc794ce8a8f24` が配布時の一覧および前回監査と一致した。[配布物監査](../verification/stage8/2026-12-03-windows/artifact-audit.json)
- 指定物の利用・導入とリロード、確認2の全操作、確認1・3・4の記録済み操作は、配置や保存結果を含め前回の証拠を採用した。前回の配置保存待機のタイムアウトと終了時エラーは、再試行で配置の保存・復元が通った事実と併せて、当時の記録にある。[Windows追加検証記録](character-relationship-chart-stage8-windows-verification-2026-12-03-ja.md)
- 確認1の追加操作ではChromeの `chrome://downloads/` の最新項目にある `characters.relations.svg` の保存先と「フォルダを開く」ボタンの存在を確認し、パス上の29,757バイトのSVGと照合した。[Chrome保存先の原ログ](../verification/stage8/2026-12-03-windows/acceptance/chrome-location-result.json)
- 確認3の追加操作では、保存前に場所を確認する設定のChromeでSVGをダウンロードし、表示されたWindows標準ダイアログの「キャンセル」ボタンを操作した。図の6人の座標、状態表示、Undo/Redoの状態と保存先のファイル一覧は操作前後で一致した。既存のブラウザ制御による中止・再試行の証拠も採用した。[Chrome取消の原ログ](../verification/stage8/2026-12-03-windows/acceptance/chrome-result.json)
- 確認4の追加操作では、指定VSIXとの照合済みインストールを隔離環境で使い、`files.simpleDialog.enable` を `false` にしてWindows標準ダイアログの「保存」ボタンを操作した。書き出した28,593バイトのSVGを読み戻し、6人、8関係、矢印6個、日本語、表示中の6人の座標を照合した。図の開き直し後の配置復元は既存記録で確認した。[VS Code標準保存の原ログ](../verification/stage8/2026-12-03-windows/acceptance/native-vscode-result.json)

追加操作の原ログ3件は `verification/stage8/2026-12-03-windows/acceptance/` に保存し、試験出力とバイト一致を確認した。Chrome・VS Codeとも標準ダイアログ内の対象ボタンをWindowsのウィンドウメッセージで操作した。普段のプロファイルでの使い心地、他OS・他ブラウザの結果は今回の記録の対象外。利用者本人の判断が必要な必須項目は残っていない。

## 文書とバックアップ

| 更新した文書 | 同じディレクトリの元ファイル |
| --- | --- |
| `README.md` | `README.backup-2026-12-03-01.md` |
| `MGMT.md` | `MGMT.backup-2026-12-03-02.md` |
| `TESTING.md` | `TESTING.backup-2026-12-03-02.md` |
| `docs/PROCESS_CHART.md` | `docs/PROCESS_CHART.backup-2026-12-03-02.md` |
| `docs/STAGE8_ACCEPTANCE.md` | `docs/STAGE8_ACCEPTANCE.backup-2026-12-03-02.md` |
| `docs/STAGE8_PHYSICAL_DEVICE_CHECK.md` | `docs/STAGE8_PHYSICAL_DEVICE_CHECK.backup-2026-12-03-02.md` |

変更明細は新規。反映先はWindowsのローカル作業フォルダ。第9段階は利用者の開始指示待ち。[第9段階の実行用指示](../docs/STAGE9_PROMPT.md)
