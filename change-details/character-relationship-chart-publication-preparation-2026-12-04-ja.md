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

Web の初回公開は GitHub Releases に決定した。公開版は `0.1.1`。現行 `v0.1.0` タグと、同じ `0.1.0` を使って手動配布した複数のVSIXを区別できる。第5工程までの変更に対応する配布コミットを固定する。[GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) · [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Pages の限定公開条件](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites)

## 維持する利用経路と公開後の判定

設定ファイルと `<本体ファイル名>.view.json`、既存の設定キー・コマンドID・表示データ v1／v2 を維持する。VS Code の旧IDだけにある配置は、新IDへ切り替える前に旧IDの移行コマンドで隣接ファイルへ保存する。移行後は旧IDを無効にして新IDで表示・保存を確認する。Web は利用者の設定・配置をブラウザ内で処理し、直接保存を使えないときはダウンロードを使う。ZIP にはオフライン起動に必要なファイルがすべて含まれる。

公表した版・配布コミットを確認し、公開先から取得した VSIX の識別子・バージョン・署名・内容、Web ZIP の内容と両配布物の SHA-256 を照合する。Pages も使う場合は公開された各静的ファイルを ZIP 内容と照合する。取得経路での起動と旧版からの移行を確認する。[配布手順](../docs/RELEASE.md#保留課題の第6工程の公開手順)

## 公開の進捗

Marketplace は認証済み管理画面での権限確認待ち。確認後、候補の publisher に切り替えた VSIX を検証し、承認範囲に従って公開する。公開日・取得先・検証結果は `TESTING.md` と本明細に追記する。Marketplace の作業には公開権限と移行を扱うため、高推論を推奨する。
