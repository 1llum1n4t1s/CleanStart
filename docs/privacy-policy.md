# Privacy Policy / プライバシーポリシー — Clean Start

**Last updated / 最終更新日:** 2026-12-23

---

## English

### Introduction

"Clean Start" (the "Extension") respects your privacy and is committed
to protecting your information. This privacy policy explains how the
Extension handles data.

### Data we collect

The Extension collects **no** personal information on its own. There is
no tracking, no analytics, and no telemetry of any kind. Your email
address and name are received only when you type them into the contact
form and submit it (see "Contact form").

### Data stored locally

The Extension stores the following preference values inside your browser
only (`chrome.storage.local`):

- Whether to auto-reload all HTTP tabs after a clear (`autorefresh`)
- Whether to run an automatic cleanup at Chrome startup (`clearonstartup`)
- The list of data types selected for deletion (`dataToRemove`)
- The selected deletion time range (`timePeriod`)

These values stay on your device and are **never** transmitted to any
external server.

If you choose a display language in the popup, the Extension also stores
the following in `chrome.storage.local`: the selected language code
(`uiLanguage`), that language's message texts copied from the Extension's
own files (`uiMessages`), and the Extension version they were copied from
(`uiMessagesVersion`). A copy of the language code is kept in the
extension origin's `localStorage` (`cpaUiLanguage`). These stay on your
device, and switching back to the automatic language option removes them.

While you fill in the contact form, a draft is kept in the Extension's
`storage.session` so that it survives the popup closing (for example,
while you check your email for the verification code). The draft holds the
name, email address, inquiry category, subject, and message you entered;
the email address a verification code was requested for and the time of
that request; the verified email address of the current support session,
if any; and, after a submission attempt, an identifier that prevents the
same inquiry from being registered twice. The verification code and the
access token are not part of the draft. `storage.session` is held in
memory and is not written to disk. The draft is deleted when the inquiry
is sent successfully, when the name, email address, subject, and message
are all emptied, or when the form finds that a different email address
has been verified since the draft was saved. It is also discarded when
the browser is closed or the Extension is reloaded, updated, disabled, or
removed.

After you successfully verify your email address in the optional contact
form, the Extension also stores these support-session values in the
extension origin's `localStorage`:

- The verified email address
- A support access token and its expiration timestamp

This record can persist across browser restarts. When the contact form
next reads it, an expired or invalid record is removed. While the record
is valid, its token is sent only to Kagayoi Support to authenticate a
later support-ticket submission without repeating email verification.

### Data sharing

The Extension does not share any data with any third party. Contact form
content goes to the developer's (Kagayoi) support desk and is never
passed to advertising or analytics third parties.

### Contact form

Only when you press "Contact support" in the popup and submit the form
does the Extension send the following to Kagayoi Support
(`https://support.kagayoi.com`). No such request happens unless you
press the button.

- The email address, optional name, inquiry category, subject, and
  message you entered
- Product ID, extension version, and locale
- Browser type and version, OS type and version, and CPU architecture (used to investigate issues and respond to inquiries)

On first use, the six-digit code delivered by email is sent to Kagayoi
Support to verify you. After verification, Kagayoi Support stores the
inquiry and replies so that you and support staff can access them. Your
cleanup settings, browsing history, and tab URLs are never sent.

### Network communication

Apart from the contact form above, the Extension does not communicate
with any external server.

All cleanup operations are performed locally through the following
Chrome standard APIs:

- `chrome.storage.local` — storing settings and the language choice locally
- `chrome.storage.session` — holding the contact-form draft in memory
- `chrome.browsingData.remove` — deleting history, cache, cookies, and
  site data
- `chrome.tabs.query` / `chrome.tabs.reload` — reloading HTTP/HTTPS tabs
  after a manual cleanup when auto-reload is enabled, and after an
  automatic startup cleanup for data types that require a fresh tab state
- `chrome.runtime` — internal messaging between popup and background
  service worker

### Permission justifications

- **storage**: Used to read and write the local settings and language
  choice listed above, and to hold the contact-form draft.
- **browsingData**: Used to delete Chrome data based on the user's
  selected data types and time range. This is the core function of the
  Extension.
- **tabs**: Used to enumerate open HTTP/HTTPS tabs and reload them (1)
  after a manual Clear operation when the user has enabled "Automatically
  reload all open web pages after clearing", and (2) after an automatic startup cleanup
  when the selected data types require a fresh tab state. Tab URLs and
  titles are read only to filter HTTP/HTTPS targets; they are never
  logged, stored, or transmitted anywhere.

### Host permissions

The Extension requests exactly one host permission,
`https://support.kagayoi.com/*`, used only to submit the contact form.
No broad host permission such as `<all_urls>` is requested.

### Remote code

The Extension does not load any code from external sources. The
Content Security Policy is set explicitly to
`script-src 'self'; object-src 'self'`, making remote script execution
impossible.

### Contact

For questions regarding this privacy policy, please contact us via the
Chrome Web Store support page.

### Changes

This privacy policy may be updated without notice. Any changes will be
reflected on this page.

---

## 日本語 (Japanese)

### はじめに

「Clean Start」（以下「本拡張機能」）は、ユーザーのプライバシーを尊重し、個人情報の保護に努めます。本プライバシーポリシーは、本拡張機能におけるデータの取り扱いについて説明します。

### 収集するデータ

本拡張機能が自動的に個人情報を収集することはありません。トラッキング、解析、テレメトリのいずれも行いません。メールアドレスとお名前は、利用者がお問い合わせフォームに入力して送信したときだけ受け取ります（「お問い合わせフォーム」の項を参照）。

### ローカルに保存するデータ

本拡張機能は、以下の設定データをユーザーの端末内（`chrome.storage.local`）にのみ保存します。

- 削除後に全 HTTP タブを自動再読み込みするかどうかのフラグ（`autorefresh`）
- Chrome 起動時に自動削除を実行するかどうかのフラグ（`clearonstartup`）
- 削除対象データ型のリスト（`dataToRemove`）
- 削除対象期間（`timePeriod`）

これらのデータは端末内にのみ保存され、外部サーバーへの送信は一切行いません。

ポップアップで表示言語を選んだ場合は、選んだ言語コード（`uiLanguage`）、拡張機能に同梱されたファイルから写したその言語の文言（`uiMessages`）、写した時点の拡張機能のバージョン（`uiMessagesVersion`）も `chrome.storage.local` に保存し、言語コードの控えを拡張機能オリジンの `localStorage`（`cpaUiLanguage`）に保存します。いずれも端末内にのみ保存し、言語を自動に戻すと削除します。

お問い合わせフォームの入力中は、メールの確認コードを見るためにポップアップを閉じても続きから入力できるよう、下書きを拡張機能の `storage.session` に一時保存します。下書きに含むのは、入力されたお名前・メールアドレス・問い合わせ種別・件名・本文、確認コードを要求した宛先と日時、認証済みのサポートセッションがある場合はそのメールアドレス、送信を試みた後は同じ問い合わせの二重受付を防ぐ識別子です。確認コードとアクセストークンは含みません。`storage.session` はメモリ上に保持され、ディスクへは書き込まれません。下書きは、問い合わせの送信に成功したとき、お名前・メールアドレス・件名・本文をすべて空にしたとき、下書きの保存後に別のメールアドレスで認証されていたことをフォームが検出したときに削除します。ブラウザを終了したときや、拡張機能を再読み込み・更新・無効化・削除したときにも破棄されます。

任意のお問い合わせフォームでメール確認に成功すると、次のサポートセッション情報も拡張機能オリジンの `localStorage` に保存します。

- 確認済みのメールアドレス
- サポート用アクセストークンと有効期限

この記録は Chrome の再起動後も残る場合があります。次にお問い合わせフォームが読み出した際、有効期限切れまたは不正な記録は削除します。有効期間中のトークンは、メール確認を繰り返さずに後続の問い合わせを送信できるよう、Kagayoi Support への認証にだけ使用します。

### データの共有

本拡張機能は、いかなるデータも第三者と共有しません。お問い合わせの内容は開発者（Kagayoi）のサポート窓口が受け取るもので、広告・解析目的の第三者へ渡すことはありません。

### お問い合わせフォーム

ポップアップの「お問い合わせ」ボタンから送信したときだけ、次の情報を Kagayoi Support（`https://support.kagayoi.com`）へ送信します。ボタンを押さない限り、この通信は発生しません。

- 入力されたメールアドレス、お名前（任意）、問い合わせ種別、件名、本文
- 製品ID、拡張機能のバージョン、ロケール
- ブラウザの種類とバージョン、OS の種類とバージョン、CPU アーキテクチャ（不具合の調査と問い合わせ対応に使用）

初回はメールで届く6桁の確認コードを Kagayoi Support へ送信して本人確認します。認証後の問い合わせと返信は、利用者本人とサポート担当者が確認できるよう Kagayoi Support に保存します。削除設定、閲覧履歴、タブの URL は送信しません。

### ネットワーク通信

本拡張機能は、上記のお問い合わせフォームを除き、外部サーバーとの通信を行いません。

削除の処理は、以下の Chrome 標準 API を介してブラウザ内のみで完結します。

- `chrome.storage.local` — 設定値と言語の選択のローカル保存
- `chrome.storage.session` — 問い合わせ下書きのメモリ上の一時保存
- `chrome.browsingData.remove` — 履歴、キャッシュ、Cookie、サイト保存データの削除
- `chrome.tabs.query` / `chrome.tabs.reload` — 手動削除で自動再読み込みが有効な場合、および起動時自動削除で再読み込み対象データを削除した場合の HTTP/HTTPS タブ再読み込み
- `chrome.runtime` — 拡張機能内部のメッセージング（popup ↔ background）

### 権限の使用目的

- **storage**: 上記のローカル設定値と言語の選択を保存・読み出すためと、問い合わせの下書きを一時保存するために使用します。
- **browsingData**: ユーザーが選択した期間・データ型に基づいて Chrome のデータを削除するために使用します。本拡張機能の中核機能です。
- **tabs**: ユーザーが「削除後に、開いているWebページをすべて自動で再読み込みする」を有効にして手動削除した場合と、起動時自動削除でキャッシュ・Cookie・サイト保存データなど再読み込み対象のデータを削除した場合に、開いている HTTP/HTTPS タブを列挙して再読み込みするために使用します。タブの URL やタイトルは HTTP/HTTPS フィルタのために参照するのみで、ログ出力・保存・外部送信は一切行いません。

### ホスト権限について

本拡張機能が要求する `host_permissions` は `https://support.kagayoi.com/*` の 1 つだけで、お問い合わせの送信にのみ使います（`<all_urls>` などの広いホスト権限はありません）。

### リモートコードの読み込み

本拡張機能は、外部からのコード読み込みを一切行いません。Content Security Policy で `script-src 'self'; object-src 'self'` を明示し、リモートスクリプトの実行を不可能にしています。

### お問い合わせ

本プライバシーポリシーに関するご質問は、Chrome Web Store のサポートページよりお問い合わせください。

### 変更について

本プライバシーポリシーは予告なく変更される場合があります。変更があった場合は、本ページを更新します。
