# 配布境界

公開 CI は依存インストール、アイコン生成、テスト後に、manifest、popup、ロケール、アイコン、`src/` を ZIP 化して Chrome Web Store へ公開を要求します。同梱サポート資産は CI 内では再同期されません。ローカル ZIP スクリプトも依存インストールとアイコン生成を行い、同梱済みソースを使用しますが、テストは実行しません。いずれの梱包経路も配布用 manifest から開発用の `key` を除去します。同期・ビルド・検証コマンドは [AGENTS.md](AGENTS.md#開発と検証) を参照してください。

版タグ push で `publish.yml` の `publish` job が CWS へ下書きアップロード（申請は `cws-submit.yml`）し、`publish-firefox` job が `manifest.firefox.json` で XPI を作り `scripts/Publish-Amo.ps1` で AMO へ新 version を提出します。手順は [../agents/cws-publishing.md](../agents/cws-publishing.md) と [../agents/firefox-amo.md](../agents/firefox-amo.md) を参照してください。
