---
name: run-cleanstart
description: Clean Start（履歴・Cookie・キャッシュを削除する Chrome 拡張機能）の起動・実行・ビルド・テスト・スクリーンショット・動作確認を行う。拡張機能を読み込んでポップアップを操作したい、削除が効くか確かめたい、画面を撮りたいときに使う。
---

# Clean Start の起動と動作確認

ビルド工程は無く、リポジトリのルートがそのまま拡張機能。`.claude/skills/run-cleanstart/driver.mjs` が headless の Chrome for Testing へ読み込み、ポップアップを操作する。削除は driver が作る専用プロファイルの中だけで起きる。コマンドはリポジトリ直下で実行する。

## 準備

`package.json` の `packageManager` と同じ版の Bun と、puppeteer 用の Chrome for Testing のキャッシュが必要。

```bash
bun run deps
```

## 実行（エージェント用）

```bash
bun --no-env-file .claude/skills/run-cleanstart/driver.mjs
```

- 127.0.0.1 の固定ページに Cookie・localStorage・CacheStorage を作り、ポップアップで全項目・全期間を選んで Clear を 2 回押し、3 つとも消えたことを確かめる。
- 成功すると `OK（コンソールエラーなし）`、終了コード 0。
- スクリーンショットは `%TEMP%\run-cleanstart\cleanstart.png`（第1引数で出力先を変えられる）。
- 別の操作は driver の `operate()` を書き換える（項目の ID は `popup.html`）。

## テスト

```bash
bun test tests/settings.test.js
```

## 落とし穴

- 実物のポップアップ（`Extensions.triggerAction` で開く）に `page.setViewport` を呼ぶと puppeteer が落ちる。
- 確認の 2 回目のクリックは、直後だと無視される（driver は 800ms 待つ）。
