# 保留課題の第1工程 — 関係リストの検索（2026-12-03 JST）

## 実装と判定

**完了。** Web版とVS Code版の **編集 → 関係** で、始点・終点のキャラクター表示名を、大小文字を区別しない部分一致で絞り込める。先頭と末尾の空白は除いて照合し、日本語IMEの変換候補を選んでいる間は直前の結果を維持する。検索欄はフォーム外に配置し、入力中のフォーカスと編集フォームを保持する。選択中の関係が一覧から隠れた場合はフォーム側に表示する。検索語は同じ設定内でタブを移動したり編集画面を開き直したりしても保持し、Web版の設定読込でリセットする。VS Code版では設定ごとのWebviewが検索語を保持する。

第10段階の基点は `2c4ae39c0bfe2b7bd9551ea47ff25694c75e244d`。着手時の作業ツリーに差分なし。第10段階のWeb ZIPを再現し、指定VSIXの実行コードを着手時のソースと照合した。JSONC、表示データ、識別子、既存保存経路、依存関係は従来どおり。外部記憶正本はローカル・Dropboxとも指定先で見つからなかった。

- 実装は `packages/ui/{editor.js,ui.html,style.css}`。検索結果の表示順と編集に使う元の配列位置を保持。
- テストは `test/web-dom-check.js` と `test/relationship-filter-browser-check.js`。
- 文書は `MGMT.md`、`docs/PROCESS_CHART.md`、両言語のルート・Web README、`TESTING.md`、`CHANGELOG.md`、`docs/{architecture,DEVELOPMENT,RELEASE}.md`。第1〜10段階の完了記録を保持し、残りの5工程を保留として記録。
- ローカル保存時は既存15ファイルを元名から同じディレクトリの連番付きバックアップへ改名した。バックアップのSHA-256と元名へ新規作成したファイルのSHA-256を照合。照合記録は `verification/relation-filter/`。

## 検証

- Windows 11 26H2（26300.10075）、Node.js 24.14.0／npm 11.9.0。隔離コピーに既存lockfileで依存を用意。構文18ファイル、Node 136件、Web DOM 21件（検索2件追加）、共有UI・既存回帰DOM 27件が合格。
- 展開したZIPをWindows Chrome 158.0.8127.37とEdge 158.0.4370.45の320×670 pxでオフライン実行。始点・終点、大小文字、変換中と確定時（CDP）、該当なし、検索解除、Tab・Enter、未反映フォーム保護、Web Undo/Redo、設定・表示のダウンロード同一性、SVG出力を確認。両環境ともHTTP(S)要求・ページエラー0件。
- Chromeで既存ブラウザ回帰7スクリプトが合格。設定・表示の直接保存用試験は模擬ハンドル。新しいZIPのネイティブ直接保存や物理キーボードからのWindows日本語IME、macOS・Linux・Safari等は今回未実施。

- VS Code 1.149.0（Electron 43.8.13）の隔離環境へ配布VSIXをインストールしてリロード。導入先50ファイル、両端の名前検索、設定・表示データのバイト同一性、未反映入力の保持、元の配列位置での編集・追加・削除、JSONCの部分更新とテキスト側Undo/Redo、別設定への切替を確認。

## 配布物

| `dist/` のファイル | バイト数 | SHA-256 |
| --- | ---: | --- |
| `character-relationship-chart-web-relation-filter-2026-12-03.zip` | 267819 | `d8ed4f75045f5f3f8bef90b568be7b27e2f28430c76373f179e974238ebb9c90` |
| `character-relationship-chart-relation-filter-2026-12-03.vsix` | 435257 | `840b96cf19b08dd59bfda15278b16b35f83ca9866973c092d8047b68400b558b` |

Web ZIPは既定の10ファイルを収録し、別出力への再ビルドとZIPのバイト列が一致した。VSIXは52ファイルを収録。拡張IDは `local.character-relationship-chart`、版数は `0.1.0`、コマンド3件。実行時依存は `jsonc-parser@3.3.1`。両配布物のライセンス、本番ファイル、サンプルと、バックアップ・テスト・開発依存の除外を照合した。ハッシュ一覧は `dist/character-relationship-chart-relation-filter-2026-12-03-SHA256SUMS.txt`。

## 第2工程の実行用プロンプト案

> Character Relationship Chart の保留課題の第2工程「エッジのドラッグ操作」だけを実施してください。作業先は `Dropbox\www\studio\character-relationship-chart` です。IDAD正本、AGENTS.md、MGMT.md、工程表、今回の変更明細とTESTING.md、設計・データ形式、共有UI・描画と既存テストを確認してください。現行の関係の選択、ノードドラッグ、パン、ズームとの競合を調べ、どの部分をつかみ何を移動するか、確定とキャンセル、保存やUndoの要否で判断が必要なら、実装前に示してください。合意した操作を共有UI中心に実装し、Web版とVS Code版で既存の検索・編集・参照・JSONCのコメント・保存・競合保護・オフライン利用を維持してください。直線・曲線・自動、各線種、矢印、並行関係と自己関係、選択とパン、取消、SVG、該当する保存・再読込・Undo/Redoを検証してください。構文・Node・DOMに加え、Windowsの実ブラウザと実Extension Hostで確認し、証拠と未確認範囲を記録してください。管理文書・説明・変更明細を更新し、指定の保全手順でVSIXとWeb ZIPを作成してください。SHA-256、反映状況、完了判定と次工程案を報告してください。後続課題と公開には着手しないでください。

推奨は高推論。線の当たり判定、既存のポインター操作、保存とSVGへの影響を調べる。完了後は両版で目的の線をつかめることと、保存対象にした操作が再読込で復元することを確認する。
