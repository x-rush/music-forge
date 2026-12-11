# Changelog

## v2.1.1 — 2026-12-11

- `--check` 体检（acedata 假 task id 探测；useapi 标 `optional`，缺 key 只提示）
- 密钥目录回退：`~/.dsh/keys/<channel>`
- vendored forge-core 对齐（含 probe 助手）

## v2.1.0 — 2026-12-11

- **真实出歌回归**（acedata `suno-v6`）：2 首 mp3，164s/165s，48kHz，0.56 credits
- **预算记账修复（重要）**：响应不带 `cost_credits` 时回退 `est_credits`——此前花费被算成 0、月积分预算门失效
  - 修复前后 `0.00` → `0.56 credits`；`verify.mjs` 增加离线回归用例（拿掉回退立即失败）
- `FORGE_LOG` / `FORGE_BUDGET` 环境变量覆盖，便于隔离测试
- **examples/**：BGM / 人声歌 / Mureka / 后期动作配方


## v2.0.0 — 2026-12

**破坏性升级：registry v2。**

- `models.json` → `schema_version: 2`：`channels.<acedata|useapi>.ops.<op>`（10 个 acedata 操作 + useapi generate），参数规格化，价格按 credits/美元分档
- `gen-music.mjs` 新增 `--dry-run`（无需 key）与 `--list`（机器可读目录）；`est_credits` 按 `max_mode` 取档
- 新增 `scripts/verify.mjs`（32 项）/ `gen-params-doc.mjs` / `reference/params.md` / `reference/channels.md`
- 共享层：[forge-core](https://github.com/x-rush/forge-core) vendored（sha256 锁）
- 文档 `.js` → `.mjs` 全部修正

## v1.x — 2026-10
初版（Suno/Mureka 双通道）。
