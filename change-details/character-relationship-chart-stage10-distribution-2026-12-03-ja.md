# 第10段階 Web配布準備と正式完了（2026-12-03 JST）

第10段階「Web版を配布可能な状態へ整える」は、Windows 11の検証済み範囲で正式完了。複数ブラウザで展開ZIPの利用を確認し、同一の静的配布物を再現できる。第9段階の指定VSIXを引き続き別に提供する。Windows以外は未確認として、配布READMEと検証記録に明記した。

## 着手時の照合

第9段階の正式完了、両配布物のSHA-256、反映記録・Dropbox照合記録、Windows Chromeと実Extension Hostの証拠を照合。現行137ファイルを取得時の状態で一時コピーへ取り込んだ。Dropbox側の14項目を改めてサイズとContent Hashで照合した。GitHubのmainと作業コピーのHEADは `938f935d6dce7ae601a8aab64a00d271684eec3f`。第8・9段階と今回の差分が同じ作業ツリーにあり、第8段階の既存ステージを保全する。

## 変更と配布物

`scripts/build-web.js` で第三者表示を同梱。新しい `scripts/package-web.js` は所定10件だけを無圧縮・固定順序・固定メタデータでZIPへ格納し、同名出力を拒否する。Node.js標準のCRC-32を使う。PowerShellのZIP試作では実行環境によって無圧縮指定のZIP方式が揃わなかったため、最終版は格納方式を明示した。両言語README、配布・開発ガイド、設計、工程、管理、検証記録を更新。Webの実行資産とサンプル、拡張manifest・識別子、データ仕様、lockfileは旧配布とバイト一致。

| 配布物 | サイズ | SHA-256 |
| --- | ---: | --- |
| `dist/character-relationship-chart-web-stage10-2026-12-03.zip` | 264,700 B | `8c5c691f33be164754d46f45c6e7f157fe8f9c2a05d98e2a57902279823f4f7c` |
| `dist/character-relationship-chart-stage9-2026-12-03.vsix` | 433,639 B | `bad1ba49dc98377788d049da55ed31846aa1afc5340563192a5777b8e133cd6c` |

## 検証と残件

WindowsのChrome、Edge、Playwright版Firefoxでオフライン利用と実ダウンロードを確認。Windows版WebKitはHTTP(S)遮断下の機能確認まで。Chromeでは選択だけを試験用に橋渡しし、実APIの書込・拒否、再読込、外部変更時の停止を確認。標準ピッカーを含めた一連の操作、他OS、Safari、Edgeのネイティブ書込等の未確認点は [検証記録](../TESTING.md) に記載。VSIXは比較ビルドの実行コードが第9段階指定物と同一で、利用中の指定物の実機結果を採用した。

ローカルの変更前後と改名バックアップは `verification/stage10/local-reflection.json`。Dropbox同期の独立照合は `verification/stage10/dropbox-audit.json`。公開前には配布先と公開範囲を決め、掲載文面に確認済み環境・保存制限を反映する。公開後は掲載先からの取得物をSHA-256一覧と照合する。[配布手順](../docs/RELEASE.md#第10段階のweb配布手順)
