# AMO 初回登録と CI 提出

AMO slug: `clean-start1`（2026-12-12 に API で初回登録済み、AMO ID 3162608）。

初回は https://addons.mozilla.org/developers/ の「Submit a New Add-on」から検証済み Firefox XPI をアップロードして登録した。GUID `{0cf0de6c-d459-4b75-a129-377868fb26db}` を維持し、categories は `privacy-security`、license は MIT。

`scripts/Publish-Amo.ps1` は登録済み GUID への新 version 提出専用で、未登録（404）では停止する。以降の新 version 提出は CI の `publish-firefox` job が担う（secrets は `AMO_JWT_ISSUER` / `AMO_JWT_SECRET`）。人手レビューの承認・公開は CI 成功と区別する。
