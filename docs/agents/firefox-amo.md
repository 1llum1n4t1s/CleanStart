# Firefox AMO 対応

`src/` は Chrome と共有し、`manifest.firefox.json` とランタイム分岐だけで両対応する。別ソースツリーや strip マーカーは持たない。

## ブラウザ差を保つ

- `background.js` の `importScripts` は `typeof importScripts === "function"` のときだけ呼ぶ。Firefox は `manifest.firefox.json` の `background.scripts` が `settings.js`・`security.js`・`background.js` をこの順に読む。
- Firefox の `browsingData.remove` は `cacheStorage`・`fileSystems` を受け付けない（未知キーで呼び出し全体が失敗する）。`CleanStartSettings.FIREFOX_UNSUPPORTED_DATA_TYPES` を background で送信前に除き、popup でも選択肢を隠す。判定は `CleanStartSettings.isFirefox()`（`runtime.getURL("")` が `moz-extension://`）。
- Firefox は `cache`・`indexedDB`・`serviceWorkers` の削除で `since` を無視して全期間を消す。`localStorage` は `since` 付きだと `remove` 全体が失敗するため、期間が全期間以外なら送らない（`since` を外して送ることもしない）。定義は `settings.js` の `FIREFOX_PERIOD_IGNORED_DATA_TYPES`・`FIREFOX_ALL_TIME_ONLY_DATA_TYPES`（Firefox 142 の `toolkit/components/extensions/parent/ext-browsingData.js` で確認）。この挙動と上の差を、README と `webstore/store-listing.firefox.{ja,en}.txt` に明示する。
- `security.js` の送信元検証は `chrome-extension://` と `moz-extension://` の両方を許可する。
- ページ注入や広域ホスト権限を追加しない。

## manifest.firefox.json の不変条件

- `background` は `scripts` 配列のみ（Firefox MV3 は `service_worker` 非対応）。`service_worker` キーは書かない。
- `browser_specific_settings.gecko.strict_min_version` は **`142.0`**（`data_collection_permissions` の導入版。揃えないと AMO の `KEY_FIREFOX_ANDROID_UNSUPPORTED_BY_MIN_VERSION` 警告が出る）。
- gecko id は本拡張専用の UUID `{0cf0de6c-d459-4b75-a129-377868fb26db}`（他拡張と共有しない）。
- `data_collection_permissions` は問い合わせフォームの実データに合わせる。`required` はメールアドレス（`personallyIdentifyingInfo`）と確認コード（`authenticationInfo`）、`optional` は問い合わせ本文（`personalCommunications`）と環境情報（`technicalAndInteraction`）。popup.html のフッターに `firefox-data-consent` を付け、Firefox だけ送信直前に許可を尋ねる。本文の許可が無いと送信せず、環境情報の許可だけが無い場合は環境情報を付けずに送る。変えると AMO の再審査が要る。
- version は `manifest.json`・`manifest.firefox.json`・`package.json` を一致させる（`publish-firefox` job が相互整合とタグ名を照合）。

## 初回 AMO 登録

slug `clean-start1` で登録済み。新 version は CI の `publish-firefox` job が提出する。詳細は [amo-registration.md](amo-registration.md)。

## ビルドと検証

```powershell
bun --bun run test
mkdir firefox-build; Copy-Item manifest.firefox.json firefox-build/manifest.json; Copy-Item popup.html firefox-build/; Copy-Item -Recurse _locales,icons,src firefox-build/
bun --bun run web-ext lint --source-dir=firefox-build
```

`firefox-build/` と `web-ext-artifacts/` は Git 管理しない生成物。

## 掲載情報の更新

公開依頼時のみ Edictora で差分を確認してから更新する。手順は [amo-listing.md](amo-listing.md)。
