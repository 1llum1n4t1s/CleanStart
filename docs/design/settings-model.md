# 設定モデル

設定は `chrome.storage.local` に保存します。

| キー | 意味 | 既定値 |
| --- | --- | --- |
| `autorefresh` | 手動削除後に全 HTTP(S) タブを再読み込みするか | `false` |
| `clearonstartup` | Chrome 起動時に自動削除するか | `false` |
| `dataToRemove` | 削除対象の配列を JSON 文字列化した値 | `cache`, `cacheStorage`, `fileSystems`, `indexedDB` |
| `timePeriod` | `last_hour` / `last_day` / `last_week` / `last_month` / `everything` | `last_hour` |

`CleanStartSettings.DATA_TYPES` が削除対象データ型の単一の真実の源です。UI の checkbox、i18n キー、正規化、起動時リロード判定も同じキー集合へ連動します。未知の値は正規化時に除外し、不正な期間は `last_hour` へ戻します。`ensureDefaults` は不足キーだけを補う冪等処理で、`onInstalled` と `onStartup` の重複実行に耐えます。

Firefox では `FIREFOX_UNSUPPORTED_DATA_TYPES`（`cacheStorage`・`fileSystems`）をポップアップで隠し、Service Worker が `browsingData.remove` へ渡す前に除きます。`FIREFOX_ALL_TIME_ONLY_DATA_TYPES`（`localStorage`）は期間が `everything` のときだけ渡し、それ以外の期間では除きます。
