# 第9段階の構成整理・検証記録（2026-12-03 JST）

第9段階「目標アーキテクチャへ構成を整理する」の実装と検証を完了。第8段階の正式受入記録、指定Web ZIP／VSIXのSHA-256、変更前ソースを照合した。第8段階VSIXのREADMEにある当時の受入待ち記載は現行の正式完了記録と時点が異なる。実行ソースは配布物と一致した。開始時のブランチは `main`、HEADとGitHub側は `938f935d6dce7ae601a8aab64a00d271684eec3f`。第8段階のステージ済み差分と未ステージの受入記録を引き継いだ。

## 変更

| 単位 | 変更 |
| --- | --- |
| 共通UI | `media/{ui.html,main.js,editor.js,style.css}` → `packages/ui/`。移行前後の実ファイルのバイト一致を確認 |
| VS Codeアダプター | `src/{extension,storage,webview}.js` とWebview内の通信・起動・テーマ → `packages/vscode-adapter/`。共有資産の許可ルートを新しい3ディレクトリへ更新 |
| Webアダプター | `web/{host,file-access,history}.js` → `packages/web-adapter/` |
| アプリと開発入口 | VS Codeのmanifest入口を `apps/vscode-extension/extension.js` へ変更。Webの起動・HTML・CSS・READMEを `apps/web/` へ移動。F5、テスト、preview、esbuild、VSIX除外設定を移行。内部互換入口3件の利用先は `packages/core` へ統一 |
| 文書 | 既存の日本語READMEと第8段階の追記を `README-ja.md` へ引き継ぎ、英語READMEを追加。Web両言語・管理・工程・設計・開発・検証・配布を更新。第8段階の正式受入資料と過去の配布物を保持 |

core実装、Schema、例題、lockfileは移行前とバイト一致。保存・Undo/Redo・SVGは従来ロジックを移した。版数0.1.0、拡張ID、コマンド、データ形式、実行時依存 `jsonc-parser@3.3.1` を維持。既存位置の削除相当は同ディレクトリ改名による退避で行う。変更版は検証済みの一時コピーから反映する。

## 配布物と根拠

| ローカルパス | サイズ | SHA-256 |
| --- | ---: | --- |
| `dist/character-relationship-chart-web-stage9-2026-12-03.zip` | 66,683 B | `dc8064f436824f4f46a0484bc81043edbf5008292231047803331c9b44a7351c` |
| `dist/character-relationship-chart-stage9-2026-12-03.vsix` | 433,639 B | `bad1ba49dc98377788d049da55ed31846aa1afc5340563192a5777b8e133cd6c` |

Windows 26H2でNode136件、DOM46件、Chrome44操作群、展開Web ZIPのオフライン操作、指定VSIXの実Extension Hostを確認した。原ログは `verification/stage9/`、環境と未確認事項は [TESTING.md](../TESTING.md)。手動確認は [第9段階の配布物と実機確認](../docs/STAGE9_ACCEPTANCE.md)。

## ローカル反映と保全

保存先は `Dropbox\www\studio\character-relationship-chart` のWindowsローカル作業コピー。元のファイルは同じディレクトリに `.backup-2026-12-03-NN` 付きで保全し、同名または移動先に新規作成した。個々の旧パス・バックアップ・新パスと照合結果は `verification/stage9/local-reflection.json`。Dropbox側の照合結果は最終報告と同期監査ログで確認する。

次は第10段階「Web 版を配布可能な状態へ整える」。開始は利用者の指示による。推奨は標準モデル、ブラウザ・OS間の原因切り分けが必要なら高推論。[工程表と次の実行指示](../docs/PROCESS_CHART.md#9-次の実行指示)
