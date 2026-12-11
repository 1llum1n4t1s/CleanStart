# Chrome Web Store 公開

## HTTP 境界

`publish.yml` はビルド済み ZIP を `scripts/Publish-Cws.ps1`（PowerShell 7）へ渡す。既存の OAuth secrets・publisher/item ID を維持し、ZIP をストリーム送信して upload 成功を確認する（既定 `-Stage All` は publish まで行うが、CI は `-Stage Upload` だけ、申請は `cws-submit.yml` が `-Stage Publish`）。重複・通信断・不明な応答を公開成功として扱わず、ストア状態を確認してから再開する。公開専用 npm CLI は使わない。変更時は HTTP fixture で成功・版/ID 不一致・upload 失敗・publish 拒否を確認する。

同期 upload の成功・ID・版を確認した場合だけ publish し、非同期 upload は API v2 で draft 版を要求と結び付けられないため停止する。upload と publish の原子的な CAS が無いため、提出中は Dashboard や他の手動公開操作を並行しない。両 workflow は repository 固定の同じ concurrency group で直列化する。

## アップロードと申請の分離

新ロケールの掲載画像欄はアップロード後でないと Dashboard に出ないため、申請は別 workflow にする。

1. `main` を push し、同じ commit に軽量タグ `vx.y.z` を付けてそのタグだけを push する（`publish.yml` が下書きアップロード）
2. Dashboard（Edictora）でロケール別の掲載画像などを整えて下書き保存する
3. `gh workflow run cws-submit.yml -f version=x.y.z --ref vx.y.z` で申請する

- `cws-submit.yml` が `:publish` する条件: 実行 ref が軽量タグ `v<version>`（`main` の祖先）で manifest の版が入力と一致する。`publish.yml` の直近のアップロード成功 run（固定ステップ名 `Chrome Web Store にアップロード（下書き）`、`actions: read` で参照）が同じ commit・同じタグから起動している。fetchStatus で item identity・直近アップロード状態・公開/審査中の版を確認できる。
- 同版が PENDING_REVIEW / STAGED / PUBLISHED / PUBLISHED_TO_TESTERS なら再送せず成功終了する。別版の審査中、より新しい版、直近アップロードの進行中・失敗、状態不明は停止する。
- Dashboard で手動アップロードした下書きなど、同じ commit のアップロード成功 run が無い場合は Dashboard から手動で申請する。
