# Clean Start 設計

現在のコード・設定・テストから確認できる設計の正本です。利用方法は [README.md](README.md)、作業規約は [AGENTS.md](AGENTS.md) を参照してください。

## 目的と境界

Clean Start は Manifest V3 の Chrome / Firefox 拡張機能で、現在のブラウザープロファイルの閲覧データを、利用者が選んだ種類と期間で削除します。削除は `browsingData` API に委譲し、Cookie を個別列挙・管理する機能は持ちません。利用者の入力を外部へ送るのは、問い合わせフォーム操作時の Kagayoi Support API だけです。

## 主要コンポーネント

| コンポーネント | 責務 |
| --- | --- |
| `manifest.json` / `manifest.firefox.json` | Chrome（service worker）/ Firefox（`background.scripts`、gecko 設定）の MV3 宣言 |
| `popup.html` / `src/popup/` | 設定表示・変更、2段階の削除確認、background とのメッセージ通信 |
| `src/background/background.js` | 設定に基づく削除、起動時削除、HTTP(S) タブ再読み込み、エラーバッジ |
| `src/shared/settings.js` | 設定スキーマ、既定値、正規化、ストレージ入出力、ブラウザー差の判定 |
| `src/shared/security.js` | メッセージ送信元の認可 |
| `src/shared/ui-localizer.js` / `_locales/` | 共通 `Localizer` と 9 言語の messages.json |
| `src/shared/kagayoi-support-*` | `@kagayoi/support-extension` 同梱の問い合わせ・評価導線 |
| `tests/` | Bun の node:test 互換テスト |
| `scripts/` / `webstore/` | アイコン生成、vitrina によるストア画像、CWS / AMO 公開スクリプト |

## 実行コンテキスト

ポップアップと background の2コンテキストです。共有 JS は IIFE で `globalThis` に公開しつつ CommonJS でも export し、classic script・`importScripts`（Chrome のみ）・テストの `require()` から使います。background は DOM 非依存の `settings.js` と `security.js` だけを読み、`ui-localizer.js` はポップアップの `<head>` 先頭で読みます。バンドラーは使わず、`src/` を Chrome と Firefox で共有し、差は manifest とランタイム判定（`isFirefox()`）だけで吸収します。

## 詳細

- 保存キー・既定値・正規化: [docs/design/settings-model.md](docs/design/settings-model.md)
- 設定変更・手動/起動時削除・排他・エラー通知・問い合わせの流れ: [docs/design/data-flow.md](docs/design/data-flow.md)
- 権限・送信元認可・CSP: [docs/design/security-permissions.md](docs/design/security-permissions.md)
- 梱包と CWS / AMO 公開: [docs/design/distribution.md](docs/design/distribution.md)

## 採用済みの設計判断

- `browsingData` はプロファイル全体へ作用するため、再読み込み対象もアクティブタブではなく全 HTTP(S) タブとし、batch 間隔で影響を抑えます。
- 起動時はセッション復元が遅れるため、時間を空けた2回の discovery を行います。代わりに起動時処理が数秒長くなります。
- 設定・セキュリティを純関数中心の共有モジュールへ分離し、Chrome API の薄い mock で直接テストします。
- Kagayoi Support 部品は拡張ごとに分岐させず配布資産を同梱し、実行時の外部資産取得を避けます。
- Firefox 対応は別ソースツリーを持たず、未対応データ型の除外と送信元 origin の許可だけで両対応します。Firefox はキャッシュ・IndexedDB・Service Worker の削除で期間を無視して全期間を消し、Local Storage は期間指定付きでは削除できないため全期間のときだけ削除します。どちらも利用者向けに項目名で明示します（定義は `settings.js`）。
- `manifest.json` の version を正本とし、`manifest.firefox.json`・`package.json` と同期します。公開 workflow は版タグとの一致を検証します。
