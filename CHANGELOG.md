# Changelog

## v2.0.0 — 2026-12

**破坏性升级：registry v2。**

- `models.json` → `schema_version: 2`：`channels.<acedata|useapi>.ops.<op>`（10 个 acedata 操作 + useapi generate），参数规格化，价格按 credits/美元分档
- `gen-music.mjs` 新增 `--dry-run`（无需 key）与 `--list`（机器可读目录）；`est_credits` 按 `max_mode` 取档
- 新增 `scripts/verify.mjs`（32 项）/ `gen-params-doc.mjs` / `reference/params.md` / `reference/channels.md`
- 共享层：[forge-core](https://github.com/x-rush/forge-core) vendored（sha256 锁）
- 文档 `.js` → `.mjs` 全部修正

## v1.x — 2026-10
初版（Suno/Mureka 双通道）。
