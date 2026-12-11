# AGENTS.md

このリポジトリのエージェント向け作業規約です。構造・設計判断は [DESIGN.md](DESIGN.md)、利用方法は [README.md](README.md) を参照してください。

## 基本

- Bun は `package.json` の `packageManager`（`bun@1.4.5`）、依存は `bun.lock` を正本とし、インストールは `bun run deps` を使う（`bun install` 直接実行へ戻さない）。
- 実装変更後は `bun --bun run test` を実行し、UI は実際のポップアップでも確認する。
- `src/shared/kagayoi-support-*`、`src/shared/ui-localizer.js`、`webstore/vitrina/` は外部正本の逐語コピーで、直接改変しない。
- `manifest.json`・`manifest.firefox.json`・`package.json` の version を一致させる（`manifest.json` が正本、タグは `v<version>`）。

## 詳細手順

- コマンド一覧・共通部品とストア画像の同期・Bun 依存の扱いは [docs/agents/development-commands.md](docs/agents/development-commands.md) を読む。
- データ型・期間・メッセージ処理・設定 UI・権限・版を変える前に [docs/agents/change-contracts.md](docs/agents/change-contracts.md) を読む。
- CWS の公開 workflow・`Publish-Cws.ps1`・申請手順を扱う前に [docs/agents/cws-publishing.md](docs/agents/cws-publishing.md) を読む。
- Firefox manifest・AMO 登録・掲載情報・ブラウザ差を扱う前に [docs/agents/firefox-amo.md](docs/agents/firefox-amo.md) を読む。Firefox 配布前は `bun --bun run web-ext lint --source-dir=firefox-build` を実行する（`firefox-build/`・`web-ext-artifacts/` は生成物）。
- AMO の初回登録・CI 提出・slug/GUID を扱う前に [docs/agents/amo-registration.md](docs/agents/amo-registration.md) を読む。
- AMO の掲載情報（説明文・カテゴリ等）を更新する前に [docs/agents/amo-listing.md](docs/agents/amo-listing.md) を読む。

## Chrome 起動スクリプトのシード必須

puppeteer.launch・chrome-launcher・Chrome の直接起動を足すときは、起動前に user-data-dir の `Local State` へ `{"password_manager":{"os_password_blank":false,"os_password_last_changed":"9223372036854775000"}}` を書く。Windows の Chromium は新規プロファイルごとに空パスワードで LogonUser を呼び、並列・連続起動で Windows アカウントがロックされる（2026-11-15 実害）。userDataDir 未指定の起動は作らず、`webstore/vitrina/lib/capture.mjs` の `seedChromeProfile` と同等の処理を先に呼ぶ（一時プロファイルは %TEMP% 配下）。
