# 保留課題の第6工程 — VS Code Marketplace登録・Web版公開の準備（2026-12-04 JST）

第5工程の英語・日本語版を基準に、Marketplace と Web 版の公開候補、旧拡張からの移行、取得後の照合手順を確認した。Web 版 0.1.1 は `satsuki-thyme/character-relationship-chart` の GitHub Releases で ZIP と SHA-256 を一般公開する承認を受けた。Marketplace は `satsuki-thyme.character-relationship-chart` の公開権限を確認できることを条件に承認を受けた。

## 確認した基準

- IDAD正本と `AGENTS.md`、`MGMT.md`、工程表、英日README、`docs/RELEASE.md`、`TESTING.md`、第5工程・第10段階の変更明細を照合した。[工程表](../docs/PROCESS_CHART.md#7-mgmtmd-の-assignment-の扱い) · [第5工程](character-relationship-chart-localization-2026-12-04-ja.md) · [第10段階](character-relationship-chart-stage10-distribution-2026-12-03-ja.md)
- 着手時の作業ツリーはクリーン。ローカル `main` は `defa6aefc6b9053d8075e593f5fe199129845c15`、GitHub の `main` は `920ceecef2156cc2070ca8021d4b5ccb0fcbf299`。後者とローカルの `origin/main` が一致し、第2〜5工程の4コミットがローカルで先行していた。GitHub連携で対象リポジトリの一般公開設定と管理権限、既存タグ `v0.1.0` が `67ccc4c009b9b72f81791c54e4d763b55c411a14` を指すことを確認した。[GitHub の現行基準コミット](https://github.com/satsuki-thyme/character-relationship-chart/commit/920ceecef2156cc2070ca8021d4b5ccb0fcbf299)
- 第5工程の Web ZIP は11ファイルで、すべて第5工程時の作業用ビルド `dist/web/` と一致。VSIX は63ファイルで、両言語の翻訳とサンプル、公開用画面例、Schema、実行依存 `jsonc-parser@3.3.1` とライセンスを含む。同梱された実行コードと現行ファイルを照合した。`vsce` が整形した英語 README はソースと表現上のバイト差がある。VSIX 内の両 manifest で `local.character-relationship-chart`、版数 `0.1.0`、VS Code `^1.85.0` を確認した。
- Dropbox 上に両配布物とチェックサム一覧があり、配布物のサイズとチェックサム一覧の値をローカルと照合した。Dropbox 側のバイナリを取得しての SHA-256 は未計測。下表はローカル配布物の実測値。

| 第5工程のファイル（`dist/`） | バイト数 | SHA-256 |
| --- | ---: | --- |
| `character-relationship-chart-web-localization-2026-12-04.zip` | 338550 | `c0eda492f1f7eb1d91e908976d0747317c2889f8998c866dca1f5a4691a3e7af` |
| `character-relationship-chart-localization-2026-12-04.vsix` | 794913 | `f4c76bc09b48f8fe1dfeed6373a5788760b495a068ead75c37c385ca47b616b9` |

## 公開候補と利用者への影響

| 選択肢 | 公開範囲と運用 | 利用者への影響 |
| --- | --- | --- |
| Marketplace の管理下にある既存 publisher または新規 publisher | 一般公開。publisher ID は登録後に変更できない。GitHub と同じ `satsuki-thyme` は候補で、空きと管理権限を確認して決める | `name` を維持しても publisher を変えると拡張IDが変わる。旧版で設定と表示データを保存してから、新しい拡張へ切り替える |
| Marketplace で `local` を継続 | この publisher の管理権限を証明できる場合に限る。リポジトリでは現行の `local` を手動配布用と記載 | 同じIDを維持できれば、publisher変更に伴う切り替えは不要 |
| GitHub Releases | 既存公開リポジトリに、版ごとの Web ZIP とSHA-256を一般配布。ホスティング設定不要 | ZIP全展開でオフライン起動。ブラウザで使う前にダウンロードと展開が必要 |
| GitHub Releases と GitHub Pages | ZIP と同じ静的ファイルも一般公開。Pages 設定・デプロイ作業と公開URLでの確認が追加 | ブラウザからすぐ使える。オフライン利用は Releases の ZIP。GitHub Pages は訪問元IPを記録する |
| 限定配布 | 承認済みの認証付き配布先を別途指定。現在の公開リポジトリの公開リリースには置かない。GitHub Pages の組織限定公開は Enterprise Cloud の条件がある | 指定された利用者が認証してZIPを取得し、展開後はオフラインで使える |

Marketplace の初回は管理画面から検証済み VSIX を手動アップロードする案。継続公開を自動化する場合は Trusted Publishing（OIDC）を選べる。現行の手動版は `local` の権限を示す根拠にならず、公開ページの確認では `local` publisher は存在し、候補の `satsuki-thyme` publisher と双方の対象拡張ページは 404。候補IDの空きと権限は認証済み管理画面で確認する。ドメイン所有を示す「Verified Publisher」バッジと、対象 publisher への公開権限は別の確認事項。[VS Code の発行手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) · [拡張 manifest](https://code.visualstudio.com/api/references/extension-manifest)

Web の公開先は GitHub Releases に決定した。公開版は `0.1.1`。現行 `v0.1.0` タグと、同じ `0.1.0` を使って手動配布した複数のVSIXを区別できる。第5工程までの変更に対応する配布コミットを固定する。[GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Pages の限定公開条件](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites)

## 維持する利用経路と公開後の判定

設定ファイルと `<本体ファイル名>.view.json`、既存の設定キー・コマンドID・表示データ v1／v2 を維持する。VS Code の旧IDだけにある配置は、新IDへ切り替える前に旧IDの移行コマンドで隣接ファイルへ保存する。移行後は旧IDを無効にして新IDで表示・保存を確認する。Web は利用者の設定・配置をブラウザ内で処理し、直接保存を使えないときはダウンロードを使う。ZIP にはオフライン起動に必要なファイルがすべて含まれる。

公表した版・配布コミットを確認し、公開先から取得した VSIX の識別子・バージョン・署名・内容、Web ZIP の内容と両配布物の SHA-256 を照合する。Pages も使う場合は公開された各静的ファイルを ZIP 内容と照合する。取得経路での起動と旧版からの移行を確認する。[配布手順](../docs/RELEASE.md#保留課題の第6工程の公開手順)

## Web 0.1.1 の公開結果

2026-12-04 JST に `satsuki-thyme/character-relationship-chart` の GitHub Releases で Web ZIP と SHA-256 一覧を一般公開した。タグ `v0.1.1` は配布コミット `dfb43dae01360411578d8f8b289c8b7ccc1438f8`。`origin/main` とタグの反映を確認した。[公開リリース](https://github.com/satsuki-thyme/character-relationship-chart/releases/tag/v0.1.1)

| 公開ファイル | バイト数 | SHA-256 |
| --- | ---: | --- |
| [Web ZIP](https://github.com/satsuki-thyme/character-relationship-chart/releases/download/v0.1.1/character-relationship-chart-web-0.1.1.zip) | 338611 | `b721d14f522bf56767358fc8c690af6304ef17c48a925ecaad1797d067d19d4e` |
| [SHA-256 一覧](https://github.com/satsuki-thyme/character-relationship-chart/releases/download/v0.1.1/character-relationship-chart-web-0.1.1-SHA256SUMS.txt) | 109 | `cf703758af60b0631c6284e25f3a7e556bb41aa1b2b13ce8afc5130a8ae7209b` |

認証なしで両ファイルを取得し、サイズ・SHA-256、GitHub API のダイジェスト、一覧に含まれる ZIP の値を照合した。公開タグの manifest と ZIP 内の英日 README の版数は `0.1.1`。ZIP の11ファイルを確認し、取得した ZIP を展開して Windows の Chrome で英日オフライン試験を再実施した。英日 README 以外の9ファイルは第5工程の ZIP と同じバイト列。[検証記録](../TESTING.md#保留課題の第6工程-web-011-の公開と検証2026-12-04-jst)

## Marketplace の準備と残件

`dist/satsuki-thyme.character-relationship-chart-0.1.1-candidate.vsix` はローカル検証用。789371バイト、SHA-256 は `dad791184c85f2def754f02b51225c0619112f86d3177a63629e73d8cb50eae0`。両 manifest の拡張ID `satsuki-thyme.character-relationship-chart` と版数 `0.1.1`、第5工程のVSIXと同じコマンドIDと実行ファイル、隔離した Windows VS Code での導入と表示版数を確認した。第5工程のVSIXに同梱されていた作業用翻訳キー一覧 `keys.json` と `markup-keys.json` は、候補の収録対象から外した。

Windows の実 Extension Host で `local.character-relationship-chart@0.1.0` と候補VSIXを別の隔離環境に導入し、同じテスト用 JSONC と旧版で保存した表示データ v1／v2 を順に開いた。新IDで人物の配置と曲線の描画が一致し、GUIで説明を編集して保存しても変数参照と JSONC コメントを保持した。旧IDの内部ストレージにだけ残った利用者データの移行は、リリース手順に記載した。今回の実機試験はファイルに保存されたデータが対象。

Marketplace は、候補 publisher への公開権限を認証済み管理画面で確認でき次第再開する。初回の権限確認と新ID向け掲載・移行案内の確定後に、配布ソースから最終VSIXを作成する。公開と取得後の署名・SHA-256照合がこの工程の残件。移行と公開権限を扱うため、高推論を推奨する。
