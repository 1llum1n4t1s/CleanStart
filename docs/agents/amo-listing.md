# AMO 掲載情報の更新

AMO の掲載情報の更新は公開依頼時のみ、Edictora の `amo` で行う（手順は vava Skill の Firefox AMO 節）。対象と正本は `%APPDATA%\Edictora\config.json` の `amoAddons` にある `clean-start1` の設定で、公開前に `edictora_amo_diff`（`edictora amo diff --item 'clean-start1'`）で差分を確認する。`push` は下書きがなく即公開されうる。

掲載文の正本は `webstore/store-listing.firefox.{ja,en}.txt`。`■` 見出しと末尾の `=== END ===` は抽出範囲の目印なので形を変えない。スクリーンショットはこの設定の対象外で、AMO Developer Hub から手動でアップロードする。

- プライバシーポリシーの正本は `docs/privacy-policy.md`（日英併記の1ファイル）。
