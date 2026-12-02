# 第8段階 実機確認・記入票

作成日 2026-10-10 JST。受入記録日 2026-12-03 JST。実施者は全項目とも利用者が代理確認を認めたCodex。Windowsのビルドは26300.10075（26H2）。

- WebはChrome 158.0.8127.37の一時プロファイルで、全展開した指定ZIPの `index.html` を使用。
- VSIX導入・リロードと確認4の既存試験は、隔離したVS Code 1.148.0（`661626d0e72f97806550790a98fb87116c9db825`）。標準保存ダイアログの追加操作は、同じ指定VSIXの内容を照合した隔離環境のVS Code 1.149.0（`fd90a6deb021003d28f232fd2199a70348aa3d28`）。
- VSIXの導入先はmanifestのインストーラー付加情報を除いて指定VSIXと一致。ほか50ファイルはバイト一致。

| 対象 | 結果 | 操作環境・実施者 | 証拠 |
| --- | --- | --- | --- |
| 指定Web ZIPの使用 | OK。全展開した `character-relationship-chart-web-stage8-2026-10-10.zip` を `file:` で開いた。現物のSHA-256も照合。 | Windows / Chrome 158.0.8127.37 / Codex | 既存 [配布物監査](../verification/stage8/2026-12-03-windows/artifact-audit.json)・[Web原ログ](../verification/stage8/2026-12-03-windows/web-result.json) |
| 指定VSIXの導入 | OK。 `character-relationship-chart-stage8-2026-10-10.vsix` を導入し、導入先51ファイルを照合。 | Windows / VS Code 1.148.0 / Codex | 既存 [配布物監査](../verification/stage8/2026-12-03-windows/artifact-audit.json)・[VS Code原ログ](../verification/stage8/2026-12-03-windows/code-combined-result.json) |
| 導入後の `Developer: Reload Window` | OK。リロードでWorkbenchが再生成され、リロード後に導入済み拡張で図を開いた。 | Windows / VS Code 1.148.0 / Codex | 既存 [VS Code原ログ](../verification/stage8/2026-12-03-windows/code-combined-result.json) |
| 1. Webの全図SVG・ドラッグ／検索／ズーム後の出力 | OK。別タブでSVGを開き、日本語・関係線・矢印・移動後の座標と、検索・ズーム後も図全体の出力を確認。追加でChromeのダウンロード履歴のファイル名・保存先を実ファイルと照合。 | Windows / Chrome 158.0.8127.37 / Codex | 既存 [Web原ログ](../verification/stage8/2026-12-03-windows/web-result.json)、追加 [Chrome保存先](../verification/stage8/2026-12-03-windows/acceptance/chrome-location-result.json) |
| 2. Web編集・Undo/Redo・設定／表示データ再読込とSVG | OK。各履歴段階のSVG、未保存表示とRedoの保持、別々の設定JSONCと表示ファイルを再読込したときのタイトル・コメント・配置を確認。 | Windows / Chrome 158.0.8127.37 / Codex | 既存 [Web原ログ](../verification/stage8/2026-12-03-windows/web-result.json) |
| 3. 狭い画面・キーボード・未反映入力と取消後の保持 | OK。320／390／768 pxでTab・Enter・Esc、フォーカス復帰、閉じる確認の取消と入力保持を確認。追加でChromeの「名前を付けて保存」の取消ボタンを操作し、図・履歴が保たれ、新規ファイルが残らないことを確認。 | Windows / Chrome 158.0.8127.37 / Codex | 既存 [Web原ログ](../verification/stage8/2026-12-03-windows/web-result.json)、追加 [Chrome取消](../verification/stage8/2026-12-03-windows/acceptance/chrome-result.json) |
| 4. VS CodeのGUI編集・テキストUndo・保存・配置復元・SVG | OK。実Extension HostでGUI編集・設定タブのUndoと保存、人物の移動と開き直し後の配置を確認。追加でWindows標準の保存ダイアログからSVGを出力し、6人・8関係・矢印・日本語と画面の座標を照合。 | Windows / VS Code 1.148.0、標準ダイアログは1.149.0 / Codex | 既存 [VS Code原ログ](../verification/stage8/2026-12-03-windows/code-combined-result.json)、追加 [VS Code標準保存](../verification/stage8/2026-12-03-windows/acceptance/native-vscode-result.json) |

必須の残件なし。ここでの操作はサンプルまたは確認用コピーを用いた。受入条件と判定は [第8段階の受入確認](STAGE8_ACCEPTANCE.md)。
