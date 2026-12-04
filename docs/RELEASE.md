# GitHub公開・配布手順

対象リポジトリは `satsuki-thyme/character-relationship-chart`。既存の `origin` を使い、新しいリポジトリは作りません。公開準備の時点でGitHub側は空、ローカルはmainブランチの初回コミット前でした。

## 公開するソース

README両言語、LICENSE、第三者ライセンス、package.json、package-lock.json、packages、apps、scripts、schema、examples、test、docs、TESTING.md、CHANGELOG.md、`.gitignore`、`.vscodeignore`、`.vscode/launch.json` が対象です。

`node_modules`、VSIX・ZIP、dist、verification、テスト生成物、`backup-YYYY-MM-DD-NN` 付きバックアップ、ローカル設定、認証ファイル、個人用作品は対象外です。個人データはリポジトリ外か `private/` に置いてください。`.view.json` を一律には除外していません。公開用サンプルの配置を共有する場合は `examples/` 内のものを確認して追加できます。

`.gitignore` は既に追跡されたファイルを除外しません。現在の初回公開以後も、コミット候補と履歴を確認します。トークン等が履歴に入っていた場合は公開前に失効と履歴対処を行います。

## 整備時のバックアップ規則

`.git` の有無を問わず、既存ファイルは更新内容を完成させ、直前の原本との一致と未使用番号を確認してから、元ファイルそのものを同じディレクトリのバックアップ名へ改名します。改名成功・元データ保持を確認した後、元のパス・名前へ更新版を書き、内容を検証します。コピーによるバックアップや直接上書きでは代替しません。新規ファイルにはバックアップは不要です。日付はAsia/Tokyoです。

| 元ファイル | バックアップ名の例 |
| --- | --- |
| `README.md` | `README.backup-2026-09-23-01.md` |
| `package-lock.json` | `package-lock.backup-2026-09-23-01.json` |
| `.gitignore`（拡張子なし） | `.gitignore.backup-2026-09-23-01` |
| `LICENSE`（拡張子なし） | `LICENSE.backup-2026-09-23-01` |

日付はバックアップ作成日、末尾の連番は同じ元ファイル・同じ日付について `01` から増やします。同名のバックアップを上書きしません。旧形式の既存バックアップは、元の日付と連番を保って `backup-` を追加しています。

`.gitignore` と `.vscodeignore` は、拡張子の有無・ディレクトリの深さを問わず新形式を除外します。旧形式のバックアップを再び持ち込んだ場合のため、旧形式の除外も維持しています。ソースZIPも公開対象ファイルだけで作り、バックアップを含めません。

この規則はソースや配布ファイルを整備するときのものです。拡張機能自身は、設定・配置・SVGの保存時にバックアップを自動作成しません。元に戻すときは、該当バックアップの内容で元ファイルを置き換えます。

## 公開前の確認と初回push

以下は管理者が公開を決めた後に実行する手順です。準備作業だけでGitHubへpushしたことを意味しません。

```sh
git status --short --branch
git remote -v
npm ci
npm run check
npm test
npm run package
git add .
git diff --cached --stat
git diff --cached --name-only
git diff --cached
```

ソース一覧にバックアップ、生成物、作品データ、個人用パス、秘密情報がないことを確認します。不要なファイルがあれば、初回コミット前は `git rm --cached -- 対象ファイル` でステージから外せます（作業ファイルは残ります）。

```sh
git commit -m "公開用ソースを整備"
git push -u origin main
```

Gitの名前・メールアドレスはコミットに記録されます。初回コミット前に自身の公開用設定を確認してください。共同作業や既存の更新がある場合は現在のブランチ・差分を確認し、上書きpushはしません。

## 利用者向けVSIX

生成された `character-relationship-chart.vsix` はソース管理に含めません。公開後にGitHub Releasesへ添付すると、利用者はNode.jsやnpmを用意せず導入できます。リリースを作る場合は、バージョン0.1.0とソースのコミットを対応付け、添付するVSIXの表示名・依存同梱・除外内容を確認します。

Marketplace公開は別作業です。現在のpublisherは手動VSIX配布用の `local` であり、Marketplace登録済みとみなさないでください。

## 初回利用者として確認

バックアップやnode_modulesを含まないソースだけを別ディレクトリへ展開し、READMEの `npm ci` から実行します。作成したVSIXをデスクトップ版VS Codeに入れ、サンプル作成→表示→GUI編集→保存→開き直しまで確認します。検証済み範囲と残りは [TESTING.md](../TESTING.md) を参照してください。

## 第2段階のパッケージ確認

`packages/core/` のJavaScriptとpackage.json、および `media/` の共有UI・アダプターがVSIXに必要です。Webviewが読み込む `packages/core/graph.js` の欠落に注意します。`jsonc-parser` とそのLICENSEを従来どおり同梱します。`test/`、`change-details/`、管理文書、coreの説明文書はVSIXに含めません。第2段階の手動検証用VSIXは `dist/character-relationship-chart-stage2.vsix`。公開版数・拡張IDは今回変更していません。

## 第3段階の配布物（当時の記録）

- `npm run build:web` で `dist/web/` を生成し、その中身を `character-relationship-chart-web-stage3.zip` にまとめる。ZIPの直下に `index.html` を置く。
- Web版には `index.html`、`app.js`、`shared.css`、`web.css`、英語と日本語のREADME、プロジェクトとjsonc-parserのLICENSE、サンプルJSONCの9ファイルを含める。VS Codeアダプター・GUIエディター・開発依存・個人データは含めない。
- ZIPを別の場所へ展開し、オフラインで `index.html` を直接開いて、ファイルの読込・表示操作を確認する。配布物の一部だけを移動しない。
- `npm run package` で共有UI変更を含むVSIXも作成する。第3段階の手動確認用は `dist/character-relationship-chart-stage3.vsix`。`web/`、`scripts/`、esbuild、Playwright、jsdomはVSIXに含めない。
- 拡張ID・表示名・版数は第2段階と同じ。両方の配布物と元ソースの内容を照合し、検証範囲を `TESTING.md` に記録する。公開やアップロード先の新設は別途決める。

## 第4段階の配布物（当時の記録）

- `npm run build:web` で `dist/web/` を生成し、直下にindex.htmlがある `dist/character-relationship-chart-web-stage4.zip` を作る。第3段階と同じ9ファイル構成で、app.jsには共有エディターと実coreの編集処理も含む。VS Codeアダプター、開発・検証依存、外部資産は含めない。
- 展開した配布物をオフラインで開き、GUIの「反映」→編集画面を閉じる→「設定をダウンロード」→実際に得たファイルの再読込を確認する。元ファイルへの直接上書きや表示データの保存は実装しない。
- `npm run package` で共有UI変更に対応するVSIXを再生成する。手動確認用は `dist/character-relationship-chart-stage4.vsix`。拡張ID・表示名・版数・依存は第3段階と同じ。Web専用ファイルとテストはVSIXへ含めない。
- 配布物と検証済みソースを照合し、結果は `TESTING.md` と `change-details/` に残す。公開・デプロイ・Marketplace作業はこの段階に含めない。

## 第5段階の配布物（2026-09-28 JST完了）

- `npm run build:web` 後の `dist/web/` 直下9ファイルを `dist/character-relationship-chart-web-stage5-completed.zip` にまとめる。直接保存機能を含む新しいapp.jsであることを確認する。
- `npm run package` 後のVSIXを `dist/character-relationship-chart-stage5-completed.vsix` とする。Webファイル・検証依存・工程表・受入手順を除外し、表示名・拡張ID・版数を維持する。
- ZIPを別の場所へ展開し、全エントリーのバイト一致、オフライン起動を確認する。VSIXの実行コードを検証済みソースと照合する。ハッシュは変更明細に記録し、古い配布物と区別する。
- 利用者の実機で通常保存・再読込と外部変更時の警告・保存停止を確認し、第5段階の完了判定を記録した。初回の `stage5` 配布物は保存し、今回の `stage5-completed` 配布物とはハッシュで区別する。実行コードは同じで、配布READMEの完了記録だけが変わる。OS・ブラウザ版数と未提示の個別試験を確認済みへ読み替えない。

## 第6段階の配布物（2026-10-01 JST、実機確認待ち）

- `npm run build:web` の9ファイルを `dist/character-relationship-chart-web-stage6.zip` へ格納し、展開後の全バイト一致・オフライン・設定と表示の実ダウンロード／再読込を検証する。
- `npm run package` の結果を `dist/character-relationship-chart-stage6.vsix` とする。実行コードとソースを照合し、Web・prompt・test・verification・開発依存を除外する。識別子と0.1.0は維持。
- 配布物の生成は実機受入完了を意味しない。ネイティブ表示データ書込の成功は第6段階受入で確認する。第5段階の完了版・過去記録を置き換えない。
- commit/push・公開・デプロイは今回の対象外。反映用パッケージは取得時差分と各SHA-256を守り、`.git` を要求する。バックアップ作成・ユーザー差分の強制置換はしない。

## 第8段階の配布（2026-10-10 JST）

`dist/character-relationship-chart-web-stage8-2026-10-10.zip` と `dist/character-relationship-chart-stage8-2026-10-10.vsix` を指定配布物とする。同じmanifest 0.1.0なのでファイル名とSHA-256で識別する。VSIXにはWeb・試験・受入/実行指示・バックアップを含めない。Webは全展開してindex.htmlを開く。利用者受入は `docs/STAGE8_ACCEPTANCE.md`。GitHub/Marketplace公開・pushは今回未実施。

## 第9段階の配布物（2026-12-03 JST）

ルートで `npm run build:web` と `npm run package` を実行する。Webは `dist/web/` 直下の9ファイルをZIPにまとめる。VSIXの入口は `apps/vscode-extension/extension.js`。共通core・UI、VS Codeアダプター、Schema、サンプル、`jsonc-parser` とライセンスを同梱する。WebアプリとWebアダプター、検証用依存、旧入口、バックアップはVSIXの除外対象。

指定名は `dist/character-relationship-chart-web-stage9-2026-12-03.zip` と `dist/character-relationship-chart-stage9-2026-12-03.vsix`。判別には版数とともにファイル名・配布SHA-256を使う。[実機確認手順](STAGE9_ACCEPTANCE.md)・[公式のVSIX作成手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#packaging-extensions)

## 第10段階のWeb配布手順

Node.js 24.14.0、npm 11.9.0とルートのlockfileを使い、新しく展開したソースで実行する。ZIPスクリプトはNode.jsの `node:zlib.crc32` を使用する。

```powershell
npm ci
npm run build:web
node scripts/package-web.js dist/web dist/character-relationship-chart-web-stage10-2026-12-03.zip
Get-FileHash dist/character-relationship-chart-web-stage10-2026-12-03.zip -Algorithm SHA256
```

ZIPは既存の同名ファイルへの上書きを拒否する。別フォルダーのビルドを固める場合は 第1引数にビルド先、第2引数にZIPパスを指定する。スクリプトは10ファイルだけをZIP直下に固定順序・固定時刻で格納し、開発依存、VS Codeソース、試験・管理資料、バックアップ、作品データを収録対象から外す。ZIPの直下に `index.html` と両言語READMEがあることを確認する。`LICENSE.txt`、`jsonc-parser-LICENSE.txt`、`THIRD_PARTY_NOTICES.md` を再配布時にも同梱する。

配布ZIPを別フォルダーにすべて展開し、検証済み環境でオフライン起動、設定と表示の再読込、編集・履歴、SVGを確認する。直接保存を使える環境とダウンロードを使う環境は [検証記録](../TESTING.md) と両言語のWeb READMEを参照する。

第10段階時点のWebの配布対象は上記ZIPと `dist/character-relationship-chart-stage10-2026-12-03-SHA256SUMS.txt`。VS Codeは第9段階の `dist/character-relationship-chart-stage9-2026-12-03.vsix` を使う。公開指示を受けた後に、公開先・公開範囲・掲載文面を確定し、添付後に利用者と同じ経路からZIPを取得してハッシュを照合する。

## 保留課題の第6工程の公開手順

Web 版 0.1.1 は2026-12-04 JSTに一般公開し、認証なしで取得した ZIP と SHA-256 一覧を照合した。配布タグ `v0.1.1` は `dfb43dae01360411578d8f8b289c8b7ccc1438f8` を指す。Marketplace は候補の publisher で公開できることを確認してから進める。[Web 版 0.1.1](https://github.com/satsuki-thyme/character-relationship-chart/releases/tag/v0.1.1) · [第6工程の変更明細](../change-details/character-relationship-chart-publication-preparation-2026-12-04-ja.md)

### 配布版の確定と検証

1. ローカルとリモートの `main`、タグ、Marketplace の既存 ID・版数、公開権限を照合する。今回の Web 公開版は `0.1.1`、GitHub のタグは `v0.1.1`。以前の `v0.1.0` は当時のソースを指す。新しい公開版は新規タグで示す。
2. アプリ版を `package.json` と `package-lock.json` に、Web 配布版を `apps/web/` の両言語 README に反映する。Marketplace の VSIX は公開権限を確認した publisher を manifest に設定して作成する。変更履歴と英日 README に対象版、取得方法、対応環境、直接保存とダウンロード、旧版からの切り替えを記載する。拡張の `name`・コマンドID・データ形式は維持する。
3. 配布コミットは `git -c core.autocrlf=false archive` で取り出し、LFを保った作業コピーと lockfile から `npm ci`、`npm run check`、`npm test`、`npm run test:web`、`npm run build:web` を実行する。`node scripts/package-web.js dist/web dist/character-relationship-chart-web-0.1.1.zip` でオフライン用 ZIP を作る。VSIX の通常生成は `npm run package`。公開用に README の相対リンクをタグに固定する場合は `npm exec -- vsce package --githubBranch v0.1.1 --out dist/character-relationship-chart-0.1.1.vsix` を使う。掲載前に英日案内、画像とリンク、同梱物、manifest の publisher・name・version・engines・コマンドを確認する。ZIP は11ファイルの許可リスト、サンプルとライセンスを照合する。両配布物のサイズと SHA-256 を記録する。[公式のパッケージと掲載文書の手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#marketplace-integration)
4. Windows の隔離 VS Code に旧 VSIX と新 VSIX を順に導入し、旧IDで保存した設定と `.view.json` を新IDで開き直す。配置と変数参照、編集・保存・再読込を日本語と英語で確認する。Web ZIP は全展開し、ネットワークを切って既存設定と表示データ v1／v2、編集・ダウンロード・再読込を確認する。直接保存の対応条件と競合時のダウンロード経路も確認する。

### Marketplace 登録と拡張IDの切り替え

Marketplace 管理画面で、管理できる publisher と候補拡張IDへの公開権限を確認する。新規登録時は publisher ID と表示名を確認してから作成する。publisher ID は登録後に変更できない。初回は管理画面から検証済みの VSIX を手動アップロードする方法がある。継続的に自動公開する場合は GitHub Actions の Trusted Publishing（OIDC）を使える。Microsoft の掲載資料ではグローバル PAT の終了日に差異があり、Azure DevOps の告知は2027-01-27への延期を記載している。本手順の初回アップロードは PAT に依存しない。[Marketplace 公式手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension) · [Azure DevOps の告知](https://devblogs.microsoft.com/devops/retirement-of-global-personal-access-tokens-in-azure-devops/)

VS Code の拡張IDは `publisher.name`。旧版 `local.character-relationship-chart` と publisher が異なる場合、利用者は新しい拡張を導入する。旧版で未保存の設定・配置を保存し、内部にだけ残る配置は旧版の **Migrate Legacy Data to File**（旧版データをファイルへ移行）で書き出す。設定と隣の `.view.json` を確認し、相関図を閉じ、旧拡張を無効化する。新拡張を導入して Window を再読み込みし、元の設定ファイルから表示・保存を確認した後に旧版をアンインストールできる。ワークスペースの拡張推奨リストなど、旧拡張IDを直接記述した箇所は新IDに更新する。[VS Code の拡張IDと導入方法](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace) · [旧版データの移行手順](../README-ja.md#拡張機能の識別子と旧版からの切り替え)

### Web 配布と公開先からの照合

- GitHub Releases を選択した場合は、承認済みコミットに対応するタグを使ってリリースを下書きし、Web ZIP と SHA-256 一覧を添付して公開する。利用者向けには ZIP の全展開と `index.html` の起動を案内する。一般公開リポジトリでは、公開リリースと添付物は一般から取得できる。[リリース管理](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)
- GitHub Pages を併設する場合は、同じ Web ZIP に含めた静的ファイルを公開対象にし、実測の HTTPS URL とオフライン用 ZIP の導線を案内する。公開環境のURLで、サブパスからの起動、相対アセット、日英切替、設定と配置の再読込・ダウンロードを確認する。`.github/workflows/` を使う場合は既存のドットファイル除外ルールを確認し、承認したワークフローだけを明示的に追跡する。[Pages の公式デプロイ手順](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- 公開後は利用者と同じ経路で、別フォルダーへ配布物とチェックサムを取得する。Marketplace は拡張ビューの **Download Specific Version VSIX** から対象版を指定する。署名検証を有効にしたままインストールし、ID・版数・中身を検査する。取得時とアップロード前の外側のSHA-256をそれぞれ記録する。差があれば署名やZIPメタデータを含めて調べ、展開後の収録ファイルごとのSHA-256を比較する。説明できない差があれば照合は未完了とする。[Marketplace の取得と署名](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#can-i-download-an-extension-directly-from-the-marketplace)
- Releases の ZIP は取得したバイト列の SHA-256 と公開前の値を比較する。リリースとタグ、タグと配布コミット、ZIP の構成を照合する。Pages を使う場合は公開 URL から静的ファイルを取得し、ZIP 内の対応ファイルと SHA-256 を比較する。取得日時、実測URL、環境、実施できなかった確認を `TESTING.md` と変更明細へ記録する。[GitHub のリリース添付物取得 API](https://docs.github.com/en/rest/releases/assets#get-a-release-asset)

## 保留課題の第5工程の配布物（2026-12-04 JST）

英語・日本語を同梱した `dist/character-relationship-chart-web-localization-2026-12-04.zip` と `dist/character-relationship-chart-localization-2026-12-04.vsix` を配布用の検証対象とする。同じアプリ版0.1.0のため、ファイル名と `dist/character-relationship-chart-localization-2026-12-04-SHA256SUMS.txt` で識別する。[変更明細](../change-details/character-relationship-chart-localization-2026-12-04-ja.md)

## 保留課題の第4工程の配布物（2026-12-04 JST）

Web ZIPは `dist/character-relationship-chart-web-sample-format-2026-12-04.zip`、VSIXは `dist/character-relationship-chart-sample-format-2026-12-04.vsix`。同じアプリ版をファイル名と `dist/character-relationship-chart-sample-format-2026-12-04-SHA256SUMS.txt` で識別する。[変更明細](../change-details/character-relationship-chart-sample-format-2026-12-04-ja.md)

## 保留課題の第3工程の配布物（2026-12-04 JST）

`dist/character-relationship-chart-web-config-variables-2026-12-04.zip` と `dist/character-relationship-chart-config-variables-2026-12-04.vsix` をこの工程の配布物とする。同じmanifest版 0.1.0 のため、ファイル名と `dist/character-relationship-chart-config-variables-2026-12-04-SHA256SUMS.txt` で識別する。Web ZIPは全展開して `index.html` を開く。[変更明細](../change-details/character-relationship-chart-config-variables-2026-12-04-ja.md)

## 保留課題の第2工程の配布物（2026-12-03 JST）

`dist/character-relationship-chart-web-edge-bend-2026-12-03.zip` と `dist/character-relationship-chart-edge-bend-2026-12-03.vsix` を使います。照合用のハッシュ一覧は `dist/character-relationship-chart-edge-bend-2026-12-03-SHA256SUMS.txt` です。VSIXの拡張IDは `local.character-relationship-chart`、アプリ版は0.1.0です。インストール後は **Developer: Reload Window** を実行してください。手動湾曲を含む表示データは version 2 になり、旧版では読み込めません。 [ローカル配布の確認手順](../TESTING.md) · [VS Code の配布手順](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#packaging-extensions)

## 保留課題の第1工程の配布物（2026-12-03 JST）

`dist/character-relationship-chart-web-relation-filter-2026-12-03.zip` と `dist/character-relationship-chart-relation-filter-2026-12-03.vsix` を使う。ハッシュ一覧は `dist/character-relationship-chart-relation-filter-2026-12-03-SHA256SUMS.txt`。VSIXの版数は0.1.0。第10段階と同じビルド・ZIP化手順を使い、ZIPの出力パスに今回の名前を指定する。VSIXは `npm run package` の出力に今回の名前を付ける。展開・インストール後の確認結果は [検証記録](../TESTING.md) を参照。
