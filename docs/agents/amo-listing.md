# AMO 掲載情報の更新

公開依頼時のみ、リポジトリルートで実行する。事前に同じコマンドへ `--dry-run`（資格情報・ネットワーク不要で入力を検証）を付けて確認する。

```powershell
bun "$HOME/.agents/skills/vava/scripts/update-amo-listing.mjs" --slug 'clean-start1' --listing 'ja=webstore/store-listing.firefox.ja.txt' --listing 'en-US=webstore/store-listing.firefox.en.txt' --privacy 'ja=docs/privacy-policy.md' --privacy 'en-US=docs/privacy-policy.md' --name 'ja=Clean Start' --name 'en-US=Clean Start' --homepage 'https://github.com/1llum1n4t1s/CleanStart' --support-url 'https://github.com/1llum1n4t1s/CleanStart/issues' --category 'privacy-security'
```

- スクリーンショットは更新されないため、AMO Developer Hub から `webstore/images/<ロケール>/screenshot-NN.png` を手動アップロードする。
- プライバシーポリシーの正本は `docs/privacy-policy.md`（日英併記の1ファイル）。
