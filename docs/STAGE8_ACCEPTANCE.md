# 第8段階の受入確認

**2026-12-03 JSTに第8段階を正式完了。** 利用者が認めたCodexのWindows代理確認を根拠に、指定配布物の使用・導入と導入後のウィンドウリロード、必須確認1〜4をすべて合格とした。第9段階は開始指示待ち。

対象: `dist/character-relationship-chart-web-stage8-2026-10-10.zip`、`dist/character-relationship-chart-stage8-2026-10-10.vsix`。VSIXは導入後に **Developer: Reload Window** を実行する。manifest版数は0.1.0のままなので表示版数だけでは識別しない。SHA-256は `dist/character-relationship-chart-stage8-2026-10-10-SHA256SUMS.txt` を参照。

## 必須受入

サンプルまたは確認用コピーで次の4項目を確認した。実施者・環境・結果・証拠は [記入票](STAGE8_PHYSICAL_DEVICE_CHECK.md)。

| 番号 | 操作 | 期待する結果 |
| --- | --- | --- |
| 1 | Web ZIPを全展開してindex.htmlを開く。SVGをダウンロードし別タブ/アプリで開く。人物をドラッグ、検索・ズームして再出力 | 図全体と現在の配置・日本語・関係線・矢印が含まれ、検索で薄くならない。ブラウザで保存先を確認できる |
| 2 | Webでタイトル等を編集→反映→閉じる。Undo/Redoの前後でSVGを出力。設定・表示データもダウンロードし、2つを読み直して再出力 | 編集/履歴/配置が整合。SVGを出力しても未保存表示やRedoが勝手に消えない。設定と表示データは別ファイル |
| 3 | Webの幅を狭め、必要なら上部をスクロール。TabでSVGへ移動しEnter。「⋯」内でEsc。編集途中で閉じる確認は一度取り消す | ボタンに届く。Escでメニューを閉じ操作元へ戻る。未反映入力が残る。ダウンロードを中止した場合も図はそのまま |
| 4 | 指定第8段階VSIXを導入しWindowリロード。GUI編集・設定テキストタブのUndoと保存、人物移動、開き直し、SVG保存 | VS Codeの編集・保存・Undo・配置復元とSVG全体出力が維持される |

OS・ブラウザ・VS Codeの版、指定Web ZIPの使用、指定VSIX導入・ウィンドウリロードを記入票に記録した。

## 自動確認との区別

2026-10-10 JSTの自動結果と原ログは `TESTING.md` / `verification/stage8/`。NodeとDOM、Linux Chromiumでの描画/実ダウンロードを確認。保存成功・競合・失敗・ピッカー取消は模擬ハンドル/故障注入で、WindowsのOSピッカーや実Extension Hostを試したことにはしない。ブラウザからのダウンロード中止/完了の確定は機能外。SVGの外部フォントを埋め込まないため端末差は残る。

## Windows実機の受入証拠

2026-12-03 JSTの既存のWindows記録から、指定Web ZIPの使用、指定VSIXの導入とリロード、確認2の全操作、確認1・3・4の記録済みの操作を採用した。追加確認はChromeのダウンロード履歴と保存先、Chromeの保存画面での取消、VS CodeのWindows標準保存ダイアログでのSVG出力の3操作。普段のプロファイルでの使い心地の評価は対象外。必須の残件なし。[既存のWindows検証記録](../change-details/character-relationship-chart-stage8-windows-verification-2026-12-03-ja.md)・[正式完了記録](../change-details/character-relationship-chart-stage8-completed-2026-12-03-ja.md)
