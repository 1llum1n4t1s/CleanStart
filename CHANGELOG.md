# 変更履歴

Git のバージョン記録・コミット差分と既存の変更履歴をもとに、確認できた版ごとの変更点をまとめています。「Git 記録日」は公開日ではありません。番号の欠番だけから未確認のリリースは補っていません。

## 未リリース

## [1.0.12] — 2026-12-23

- Firefox 版（Firefox 142 以降）を追加。Firefox では「Cache Storage」「ファイルシステム」を選択肢に表示せず、キャッシュ・IndexedDB・Service Worker の削除は期間にかかわらず全体が対象になります。Local Storage は期間が「全期間」のときだけ削除します。問い合わせ送信の前に Firefox のデータ送信許可を確認します。
- 問い合わせの送信時に、ブラウザと OS の種類・バージョン、CPU アーキテクチャを添付するようにし、添付する内容を送信前にフォームに表示します。Firefox では環境情報の送信を許可しなくても、添付せずに問い合わせを送れます。
- 問い合わせダイアログの内側でドラッグを始めて背景で離しても、ダイアログが閉じないようにしました。
- 削除ボタンを、選択内容の要約と一緒に画面の固定バーへ移しました。2回押しの確認は時間切れをなくし、「やめる」ボタン・Esc・設定の変更で取り消せます。
- 削除後に、削除した項目と期間の結果を表示します。失敗したときと応答に時間がかかっているときは、それぞれの状況と次の操作を表示します。
- 削除する項目を種類ごとにグループ化し、各項目の影響の説明と詳しい説明、「すべて選択」「すべて解除」を追加しました。
- 閲覧履歴を残すかどうか、期間どおりに消えない項目、起動時削除の範囲、再読み込みで入力内容が失われる可能性などの注意を表示します。

## [1.0.11] — Git 記録日: 2026-11-16

- 表示言語を日本語のほか、英語・簡体字中国語・繁体字中国語・韓国語・スペイン語・フランス語・ドイツ語・ポルトガル語（ブラジル）の9言語に対応（ブラウザの表示言語に合わせて切り替わり、拡張機能内でも切り替え可能）
- アイコンをガラス調の新しいデザインに変更
- ストア掲載の説明文と画像を9言語分用意

## [1.0.10] — 2026-10-21

- 設定の保存・読み込みに失敗した際は保存済みの内容を再表示して通知し、保存中や読み込みに失敗した状態での削除を防ぐようにしました。
- 手動削除の再読み込み中に起動時削除が合流した場合も、遅れて復元されるタブを再探索し、同じタブを二重に再読み込みしないようにしました。

## [1.0.9] — Git 記録日: 2026-08-30

- 配布スクリプトをpnpmへ統一
- 削除処理の競合と表示文言を修正
- Kagayoi Support共通部品と公開情報を同期
- Node依存関係を更新
- ストア掲載文を更新
- プライバシーポリシーにお問い合わせフォームの取り扱いを追記

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/826cf321a7e1b0ccf7d0d40f175247ae0f44f3d6) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/d35b42fb65a072ca4a12b2ba68584180328aead7...826cf321a7e1b0ccf7d0d40f175247ae0f44f3d6)。

## [1.0.8] — Git 記録日: 2026-08-08

- クリア処理の堅牢化とプライバシー整合を修正
- ランディングページを追加
- CWS アップロードの bin 名を chrome-webstore-upload に修正
- publish.yml の Node を 22 に引き上げ

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/d35b42fb65a072ca4a12b2ba68584180328aead7) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/300b2fdbe4fcf74acd5955791c4e29463ef19a4f...d35b42fb65a072ca4a12b2ba68584180328aead7)。

## [1.0.7] — Git 記録日: 2026-06-18

- pnpm 移行と CLAUDE.md 整備

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/300b2fdbe4fcf74acd5955791c4e29463ef19a4f) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/57143ec6981442c09e4ae71ba5f1f50186f67332...300b2fdbe4fcf74acd5955791c4e29463ef19a4f)。

## [1.0.6] — Git 記録日: 2026-05-10

- ポップアップ UI モダン刷新 + 日本語化

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/57143ec6981442c09e4ae71ba5f1f50186f67332) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/ed469c209f0f65844c0792400efa9ab04c0abfc6...57143ec6981442c09e4ae71ba5f1f50186f67332)。

## [1.0.5] — Git 記録日: 2026-05-04

- クリア後に全タブをリロードする動作へ戻し、完了時のチェックマーク表示と不要になった activeTab 権限を削除。

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/ed469c209f0f65844c0792400efa9ab04c0abfc6) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/3e9e36b65095571234d4b2d42c22778381777d07...ed469c209f0f65844c0792400efa9ab04c0abfc6)。

## [1.0.4] — Git 記録日: 2026-05-03

- 手動クリア後のリロードをアクティブタブに限定し、設定保存時のちらつきを修正。
- バックグラウンド処理への通信にタイムアウトと再試行を追加し、並行実行・エラー表示を改善。

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/3e9e36b65095571234d4b2d42c22778381777d07) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/12b7723e2dbeab1988f19f39adfc7c2d406b623c...3e9e36b65095571234d4b2d42c22778381777d07)。

## [1.0.3] — Git 記録日: 2026-05-03

- ストレージエラー処理とSW起動安定性の修正

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/12b7723e2dbeab1988f19f39adfc7c2d406b623c) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/01e08d981b9089e91a335341481c86527d0a157a...12b7723e2dbeab1988f19f39adfc7c2d406b623c)。

## [1.0.2] — Git 記録日: 2026-04-21

- 配布用のバージョン情報を更新。機能変更はありません。

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/01e08d981b9089e91a335341481c86527d0a157a) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/878ab6fa534ce843b4b550d7800d7a73e0df2c5f...01e08d981b9089e91a335341481c86527d0a157a)。

## [1.0.1] — Git 記録日: 2026-04-21

- UI改善・全タブリロード対応・デフォルト削除対象変更

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/878ab6fa534ce843b4b550d7800d7a73e0df2c5f) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/9662343598ecd904e06ae79aad43ee98b90ef682...878ab6fa534ce843b4b550d7800d7a73e0df2c5f)。

## [1.0.0] — Git 記録日: 2026-04-21

- 1.0.0 リリース準備 - 死にコードのオプションページ削除
- Chrome Web Store 公開準備 - SS 自動生成・privacy-policy 拡充・publish workflow

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/9662343598ecd904e06ae79aad43ee98b90ef682) / [変更差分](https://github.com/1llum1n4t1s/CleanStart/compare/90433c9a616f7842d5e30f3a2794005df73ca1c5...9662343598ecd904e06ae79aad43ee98b90ef682)。

## [0.1.0] — Git 記録日: 2026-04-20

- セキュリティ: localize の textContent 化 / onMessage の sender 検証 / message.tab 任意注入封じ / setFlag ホワイトリスト化 / CSP 明示
- 機能: Cookie フィルタ UI 廃止 → browsingData での一括削除に統一 (cookies / host_permissions `<all_urls>` 権限を返上)
- UX: Clear ボタン 2 段階確認 (idle→confirming→busy→done) / clearonstartup 有効時の警告バナー
- パフォーマンス: クッキー削除/タブリロードのバッチ並列化 / popup/options が ensureDefaults → load に切替 / CJK OTF フォント (~22MB) 同梱廃止しシステムフォントに
- 品質: STARTUP_RELOAD_DATA_TYPES と DATA_TYPE_MESSAGE_KEYS を shared に集約 / options.js の null ガード追加 / safeAsync ヘルパー導入
- onStartup × onInstalled race を ensureDefaults で解消

出典: [版の記録](https://github.com/1llum1n4t1s/CleanStart/commit/90433c9a616f7842d5e30f3a2794005df73ca1c5)。
