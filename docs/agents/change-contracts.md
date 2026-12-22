# 変更時に維持する契約

- データ型の変更では `src/shared/settings.js` の `DATA_TYPES`、`DATA_TYPE_MESSAGE_KEYS`、`normalizeDataToRemove`、`STARTUP_RELOAD_DATA_TYPES`、既定選択、`FIREFOX_UNSUPPORTED_DATA_TYPES`、`FIREFOX_PERIOD_IGNORED_DATA_TYPES`、`FIREFOX_ALL_TIME_ONLY_DATA_TYPES` を点検し、`popup.html` の checkbox value と `_locales/<9 言語>/messages.json`（en ja zh_CN zh_TW ko es fr de pt_BR）を揃える。`cache` と `cacheStorage` は独立した選択肢として維持する。
- 期間の変更では `TIME_PERIODS`、`TIME_PERIOD_MESSAGE_KEYS`、`getSince`、既定値、ポップアップと翻訳を揃える。
- Service Worker の共有処理は DOM 非依存の `settings.js` / `security.js` を使う。文言は `src/shared/ui-localizer.js`（Kagayoi.Support `clients/chrome-extension/l10n` の逐語コピー。直接改変しない）でポップアップの `<head>` 先頭にだけ読み込む。`bun D:/Dev/Kagayoi.Support/clients/chrome-extension/l10n/verify-l10n.mjs --repo .` で V1〜V11 を確認する。
- メッセージ処理の変更では送信元認可と保存設定による削除対象の決定を維持し、`tests/security.test.js` と `tests/background.test.js` で確認する。並行性とエラー通知は [../design/data-flow.md](../design/data-flow.md) に照合する。
- ポップアップの設定処理の変更では、保存遅延・保存失敗・読込失敗を実際のポップアップで確認する。保存中・削除中の操作抑止、変更時の削除確認解除、保存後の再読込とエラー表示を維持する。
- 権限と外部通信の変更では [../design/security-permissions.md](../design/security-permissions.md) の境界に照合し、manifest、問い合わせ契約、利用者向け説明とプライバシーポリシーの整合を確認する。
- バージョン更新では `manifest.json` の `version` を正本として `manifest.firefox.json`・`package.json` と同期し、配信タグ名は `v<manifest version>` に揃える。
