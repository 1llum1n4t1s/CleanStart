# 開発・検証コマンド

CI に合わせる場合は Bun 1.4.5（`package.json` の `packageManager`）を使い、依存関係は `bun.lock` を正本とします。

```bash
bun run deps                                       # lockfile に従うインストール
bun --bun run test                                 # Bun の node:test 互換の全テスト
bun test tests/settings.test.js                    # 単一ファイル
bun test --test-name-pattern="<名前>" tests/*.test.js
bun --bun run sync:support                         # 共通 JS/CSS を同期
bun --bun run sync:support --check                 # 書き換えずに正本との一致を検証
bun --bun run generate-icons                       # sharp で icons/ を生成
bun --bun run generate-screenshots                 # vitrina でストア画像を生成（Windows=release 9言語、他=smoke）
bun --bun run build                                # support 同期 + icons + screenshots
bash zip.sh                                        # Git Bash + zip で配布 ZIP 作成
pwsh -NoProfile -File zip.ps1                      # Windows で配布 ZIP 作成
```

- 初回準備は依存インストール後に `bun --bun run build`。動作確認は `chrome://extensions` でリポジトリ直下を読み込み、編集後に拡張をリロードする。
- 実装変更後は `bun --bun run test`。テストはビルドを介さずソースを直接読む。UI の表示・操作は実際のポップアップでも確認する。
- ZIP スクリプトと公開 CI は同梱済みの `src/` を梱包し、サポート同期を実行しない。`bun --bun run build` は追跡済みアイコンと ignored の `webstore/images/` を生成する。

## 共通部品とストア画像

- サポート部品の正本は `@kagayoi/support-extension`。同梱ファイルを直接改変せず、package 更新後に `sync:support` で反映し、`--check` で JS 2 本・CSS 3 本の一致、テストで組み込み契約を検証する。
- ストア画像は `webstore/vitrina/`（Kagayoi.Support `clients/chrome-extension/store-assets` の逐語コピー。直接改変せず `sync-kit.mjs --repo` で同期）が `webstore/store-assets.json`・`store-assets.steps.mjs` から実 popup を9言語で撮影する。文言は `_locales` 参照を優先し、新規見出しは9言語で直書きする。popup の構成・文言を変えたら再生成し、`bun webstore/vitrina/vitrina.mjs verify` と `ui-defects.json` を確認する。

## Bun 依存

- `bunfig.toml` の `minimumReleaseAge = 86400` を維持し、例外は `minimumReleaseAgeExcludes`、依存の実行許可は `package.json` の `trustedDependencies` に置く。CI は `scripts/Initialize-BunBuild.ps1 -VersionFile package.json` で同じ環境を準備する。
- 固定復元は `bun run deps`（lock 欠落・破損を拒否し、`[run] bun=true` で postinstall まで Bun で実行）。通常の `bun install` 直接実行へ戻さない。
- ローカル監査は `bun audit`。Dependabot 更新 PR は維持し、Dependency validation で検証する。
