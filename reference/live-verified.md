# music-forge 实测与校验记录

## 历史实测（2026-10-10 / 2026-10-13，保留）

- acedata：`suno-v6` / `suno-v6-mini` 异步全链出歌（提交 → `POST /suno/tasks` 轮询 → 下载）；401 invalid_token / 403 used_up 错误路实测；响应不含 `cost` 时按 0.56 credits 估。
- useapi：`mureka-v95` job 提交与轮询（每次 2 首）；job 保留 7 天。
- 15 个 `/suno/*` 端点 + 21 个 action 参数面已逐键对照存档（`reference/endpoint-schemas.json`）。

## 本次迁移（2026-12-10，registry v2 + forge-core）

- 结构：`models.json` 升到 `schema_version: 2`，改为 `channels.<provider>.ops.<op>`（endpoint/action + inputs 槽位 + 参数规格 + price）；`availability` 已移除。
- CLI：`gen-music.mjs` 改为 v2 读取；新增 `--dry-run`（**不需要 key**）与 `--list`（机器可读目录）；`est_credits` 按 `max_mode` 从 price tiers 取值。
- 共享层：vendored `lib/forge-core.mjs`（sha256 锁 + commit 记录），`scripts/sync-core.mjs` 用于维护。
- 新增 `scripts/verify.mjs`（32 项）：registry↔schema、全模型×通道×2 种输入模式 dry-run、core 哈希、文档卫生；`scripts/gen-params-doc.mjs` 生成 `reference/params.md`。
- 文档：SKILL/README 全量改为 `.mjs` 与 v2 结构；新增 `reference/channels.md`（双通道字段名对照）。

### 未做的真实调用

本次环境**没有 `ACEDATA_SUNO_API_KEY` / `USEAPI_TOKEN`**，因此未做新的真实出歌回归；上述历史实测仍是当前唯一真实证据。有 key 时可跑：

```bash
node scripts/gen-music.mjs --model suno-v6 --prompt "回归测试" --instrumental --out /tmp/mf-smoke   # ≈0.56 credits
node scripts/gen-music.mjs --model mureka-v95 --prompt "lofi" --instrumental --out /tmp/mf-mureka   # 扣 2 首额度
node scripts/budget.mjs --check
```
