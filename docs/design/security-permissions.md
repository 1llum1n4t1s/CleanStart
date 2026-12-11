# セキュリティと権限

- Chrome API 権限は `storage`、`browsingData`、`tabs`。Cookie 削除に `cookies` 権限は使いません。
- host permission は Kagayoi Support の HTTPS origin だけです。
- Service Worker は `sender.id`、`sender.tab`、`sender.url`（`chrome-extension://` / `moz-extension://`）を検証し、他拡張・content script・Web origin からの削除要求を拒否します。
- 削除対象は受信メッセージから決めず、正規化した保存設定だけを信用します。
- 拡張ページの CSP はローカル script のみを許可し、外部 JavaScript や外部フォントを実行時に読み込みません。
- Firefox 版は `data_collection_permissions` で問い合わせの送信データを宣言し、送信直前に許可を尋ねます。
