# Firefox AMO 対応

`src/` は Chrome と共有し、`manifest.firefox.json` とランタイム分岐だけで両対応する。別ソースツリーや strip マーカーは持たない。

## ブラウザ差を保つ

- `background.js` の `importScripts` は `typeof importScripts === "function"` のときだけ呼ぶ。Firefox は `manifest.firefox.json` の `background.scripts` が `settings.js`・`security.js`・`background.js` をこの順に読む。
- Firefox の `browsingData.remove` は `cacheStorage`・`fileSystems` を受け付けない（未知キーで呼び出し全体が失敗する）。`CleanStartSettings.FIREFOX_UNSUPPORTED_DATA_TYPES` を background で送信前に除き、popup でも選択肢を隠す。判定は `CleanStartSettings.isFirefox()`（`runtime.getURL("")` が `moz-extension://`）。
- Firefox の HTTP キャッシュ削除は期間を絞れず全体削除になる。この挙動と上の差を、README と `webstore/store-listing.firefox.{ja,en}.txt` に明示する。
- `security.js` の送信元検証は `chrome-extension://` と `moz-extension://` の両方を許可する。
- ページ注入や広域ホスト権限を追加しない。

## manifest.firefox.json の不変条件

- `background` は `scripts` 配列のみ（Firefox MV3 は `service_worker` 非対応）。`service_worker` キーは書かない。
- `browser_specific_settings.gecko.strict_min_version` は **`142.0`**（`data_collection_permissions` の導入版。揃えないと AMO の `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` 警告が出る）。
- gecko id は本拡張専用の UUID `{0cf0de6c-d459-4b75-a129-377868fb26db}`（他拡張と共有しない）。
- `data_collection_permissions` は問い合わせフォームの実データに合わせる。`required` はメールアドレス（`personallyIdentifyingInfo`）と確認コード（`authenticationInfo`）、`optional` は問い合わせ本文（`personalCommunications`）と環境情報（`technicalAndInteraction`）。popup.html のフッターに `firefox-data-consent` を付け、Firefox だけ送信直前に許可を尋ねる。変えると AMO の再審査が要る。
- version は `manifest.json`・`manifest.firefox.json`・`package.json` を一致させる（`publish-firefox` job が相互整合とタグ名を照合）。

## 初回 AMO 登録

AMO slug: `clean-start1`（2026-12-12 に API で初回登録済み、AMO ID 3162608）。

初回は https://addons.mozilla.org/developers/ の「Submit a New Add-on」から、検証済みFirefox XPIをアップロードして登録する。GUIDは `{0cf0de6c-d459-4b75-a129-377868fb26db}` を維持し、categoriesは `privacy-security`、licenseはMITとする。PowerShell publisher（`scripts/Publish-Amo.ps1`）は登録済みGUIDへの新version提出専用で、未登録の404では停止する。初回完了後はCIの `publish-firefox` jobが新versionの提出を担う（secrets は `AMO_JWT_ISSUER` / `AMO_JWT_SECRET`）。人手レビューの承認・公開はCI成功と区別する。

## ビルドと検証

```powershell
bun --bun run test
mkdir firefox-build; Copy-Item manifest.firefox.json firefox-build/manifest.json; Copy-Item popup.html firefox-build/; Copy-Item -Recurse _locales,icons,src firefox-build/
bun --bun run web-ext lint --source-dir=firefox-build
```

`firefox-build/` と `web-ext-artifacts/` は Git 管理しない生成物。

## 掲載情報の更新

`--dry-run` は資格情報・ネットワークなしで入力を検証する。このスクリプトはスクリーンショットを更新しないため、AMO Developer Hub から手動アップロードする（`webstore/images/<ロケール>/screenshot-NN.png`）。プライバシーポリシーの正本は `docs/privacy-policy.md`（日英併記の1ファイル）。

リポジトリルートで実行する。AMO 更新は公開依頼時のみ実行し、事前に同じコマンドへ `--dry-run` を付けて入力を確認する。slug は登録後の値に置き換える。

```powershell
bun "$HOME/.agents/skills/vava/scripts/update-amo-listing.mjs" --slug 'clean-start1' --listing 'ja=webstore/store-listing.firefox.ja.txt' --listing 'en-US=webstore/store-listing.firefox.en.txt' --privacy 'ja=docs/privacy-policy.md' --privacy 'en-US=docs/privacy-policy.md' --name 'ja=Clean Start' --name 'en-US=Clean Start' --homepage 'https://github.com/1llum1n4t1s/CleanStart' --support-url 'https://github.com/1llum1n4t1s/CleanStart/issues' --category 'privacy-security'
```
