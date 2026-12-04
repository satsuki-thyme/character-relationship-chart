# management

Character Relationship Chart

## task

- [x] Webアプリへの転用
  - アーキテクチャの参照
    - [配布構成を比較](https://chatgpt.com/share/6ab3751e-7c68-83ee-9a05-e8794a676477)
    - `Dropbox\www\studio\character-relationship-chart\docs\architecture.md`
  - [x] [作業計画をChatGPTに作ってもらう](https://chatgpt.com/g/g-p-6ab378df8c348191b8bb829564f075b9/c/6ab41e5c-d35c-83e8-b37d-c9c734dd42b5)
  - [x] 作業計画に従って作業指示を出していく
    - [x] 第1段階: UIとVS Code固有処理の境界を分離（2026-09-23、検証範囲は `TESTING.md`）
    - [x] 第2段階: 共通コアを分離し、ドラッグ時の詳細表示とエッジラベルの描画順を修正（2026-09-24、検証範囲は `TESTING.md`）
    - [x] 第3段階: 読取専用の最小Web版を実装・検証（2026-09-24、保存・編集・Undo・競合・本格再編は対象外、検証範囲は `TESTING.md`）
    - [x] 第4段階: Web版に共通GUI編集と設定ダウンロードを追加・検証（2026-09-24、直接上書き・表示データ保存・Undo・競合・本格再編は対象外、検証範囲は `TESTING.md`）
    - [x] 第5段階: 元設定への直接保存と競合保護を実装・検証（2026-09-28 JST）。自動試験と利用者の実機での通常保存・再読込・外部変更時の保存停止を確認して完了。未確認範囲は `docs/STAGE5_ACCEPTANCE.md`。第6段階の現在地は次項。
    - [x] 第6段階: 表示データ保存・復元と追加不具合修正の受入完了（2026-10-02 JST）。Web3項目・VS Code追加3項目のokと既存自動検証を照合し、利用者が指定修正版VSIXの導入・Windowリロード後の試験だったと確認。詳細は `docs/STAGE6_ACCEPTANCE.md`。
      - 過去の検証記録の更新: 原ログ・ソース・配布物を照合し、`TESTING.md` に根拠と検証範囲、`docs/STAGE6_ACCEPTANCE.md` に未受領の実機報告欄を追記。詳細は `change-details/character-relationship-chart-stage6-verification-2026-10-01-ja.md`。反映用成果物の更新であり、Dropboxへの反映完了とは区別する。
      - 過去の修正: `change-details/character-relationship-chart-stage6-fixes-2026-10-01-ja.md`。現在のソースとユーザー差分を保護し、旧実装は再適用しない。前回の実機結果は `docs/STAGE6_PHYSICAL_DEVICE_CHECK.md` に保持。追加修正は `change-details/character-relationship-chart-stage6-vscode-redisplay-fix-2026-10-01-ja.md`。追加3項目のokは受領済み。導入確認前の照合・反映結果は `change-details/character-relationship-chart-stage6-records-review-2026-10-02-ja.md`。導入確認受領後の完了記録は `change-details/character-relationship-chart-stage6-completed-2026-10-02-ja.md`。
    - [x] 第7段階: **2026-10-09 JSTに正式受入完了**。Web受入1〜5とVS Code項目6の利用者報告、既存自動検証、指定第7段階VSIX導入・Windowリロードの追加報告、配布物3件のSHA-256照合を根拠とする。インストール先ファイルの実測ハッシュは未取得。ローカル下書き保存は「当面採用しない」で決定。`docs/STAGE7_ACCEPTANCE.md`・`change-details/character-relationship-chart-stage7-completed-2026-10-09-ja.md` に詳細。第8段階の現在地は下記。
      - [指定第7段階VSIXの導入とWindowリロードに関する報告（2026-10-09 JST）](/docs/Stage7-Report-on-the-Implementation-of-Designated-Stage7-VSIX-and-Window-Reloading.md)
      - 受入前の調査（履歴）: 2026-10-09 JSTに項目5の未反映フォームでは明示破棄で正常に閉じられると確認。項目6のVS Code Undoは `.jsonc` テキストタブで確認。表示データだけの再読込と未反映フォームの共存は既存自動試験を根拠とする。
    - [x] 第8段階: **2026-12-03 JSTに正式受入完了**。指定Web ZIPの使用と指定VSIXの導入・リロード、Web確認1〜3とVS Code確認4を、利用者が認めたCodexのWindows代理確認で受け入れた。[受入確認](docs/STAGE8_ACCEPTANCE.md)・[記入票](docs/STAGE8_PHYSICAL_DEVICE_CHECK.md)・[正式完了記録](change-details/character-relationship-chart-stage8-completed-2026-12-03-ja.md)。
    - [x] 第9段階: **目標アーキテクチャへ構成を整理する（2026-12-03 JST完了）**。共有UI・環境別アダプターと両アプリの入口を移行。Node・DOM・Chrome・実Extension Hostと両配布物を確認済み。[変更明細](change-details/character-relationship-chart-stage9-implementation-2026-12-03-ja.md)・[検証結果](TESTING.md)。
    - [x] 第10段階: **Web版を配布可能な状態へ整える（2026-12-03 JST正式完了）**。Windowsで検証したWeb ZIPの再現性と配布時の対応範囲を確認。公開は別途指示を待つ。[変更明細](change-details/character-relationship-chart-stage10-distribution-2026-12-03-ja.md)・[検証結果](TESTING.md)。
    - [x] プロジェクトを、IDADを参照して進めるよう書き直す内容をChatGPTに作ってもらう
    - [x] ChatGPTに行程表（`Dropbox\www\studio\character-relationship-chart\docs\PROCESS_CHART.md`）を出してもらう
    - [x] [第6段階](/docs/STAGE6_*.md)

## assignment

- [x] 保留課題の第1工程 — 関係リストをキャラクター名で絞り込む（2026-12-03 JST完了）。WindowsのChrome・Edge、指定VSIXの実Extension Host、両配布物を確認。[変更明細](change-details/character-relationship-chart-relation-filter-2026-12-03-ja.md)・[工程表](docs/PROCESS_CHART.md#7-mgmtmd-の-assignment-の扱い)。
- [x] 保留課題の第2工程 — エッジのドラッグ操作（2026-12-03 JST完了）。Web版とVS Code版で関係線の湾曲を調整。WindowsのChrome・Edgeと指定VSIXの実Extension Hostで保存・復元・SVGを確認。[変更明細](change-details/character-relationship-chart-edge-bend-2026-12-03-ja.md)・[検証記録](TESTING.md)。
- [x] 保留課題の第3工程 — 設定ファイルの変数（2026-12-04 JST完了）。最上位の `variables` で定義し、タイトル・名前・説明・色の全体を `var(名前)` で指定する。重複・未定義・循環をエラーにする。WindowsのChrome・Edgeと実Extension Hostで参照式のGUI編集・保存・再読込を確認。[変更明細](change-details/character-relationship-chart-config-variables-2026-12-04-ja.md)・[検証記録](TESTING.md)。
- [x] 保留課題の第4工程 — サンプル設定ファイルの作り替え（2026-12-04 JST完了）。公開サンプルを項目ごとに改行し、両版の同梱と表示を確認。[変更明細](change-details/character-relationship-chart-sample-format-2026-12-04-ja.md)。
- [x] 保留課題の第5工程 — 英語化（2026-12-04 JST完了）。Web版とVS Code版の英語・日本語表示、両言語のサンプル・説明書・画面例を整備。[変更明細](change-details/character-relationship-chart-localization-2026-12-04-ja.md)。
- [ ] 保留課題の第6工程 — VS Code Marketplace登録・Web版公開（2026-12-04 JST着手）。[変更明細](change-details/character-relationship-chart-publication-preparation-2026-12-04-ja.md)・[公開手順](docs/RELEASE.md#保留課題の第6工程の公開手順)。
  - [ ] Marketplace。`satsuki-thyme.character-relationship-chart` の一般公開を条件付きで承認済み。publisher への公開権限を確認中。
  - [x] Web版。`0.1.1` の Web ZIP と SHA-256 一覧を一般公開し、2026-12-04 JST に認証なしで再取得して照合済み。[GitHub Releases](https://github.com/satsuki-thyme/character-relationship-chart/releases/tag/v0.1.1)
