# music-forge

**Multi-channel AI music generation for coding agents** — full songs with vocals, instrumental BGM, custom lyrics (zh/en). Two channels: **Suno via AceDataCloud** (platform credits) and **Mureka via useapi.net** (your own subscription). Models, operations, parameters and prices live in `models.json` (registry v2): **a new model or parameter is a JSON edit, not a code change**.

[![check](https://github.com/x-rush/music-forge/actions/workflows/check.yml/badge.svg)](https://github.com/x-rush/music-forge/actions/workflows/check.yml) [![license](https://img.shields.io/badge/license-MIT-5DEFFF)](LICENSE)

```bash
git clone https://github.com/x-rush/music-forge ~/.agents/skills/music-forge
export ACEDATA_SUNO_API_KEY=...   # Suno relay (platform.acedata.cloud)
export USEAPI_TOKEN=...           # optional: your own Mureka plan

node scripts/gen-music.mjs --check                                  # zero-cost credential probe
node scripts/gen-music.mjs --model suno-v6 --prompt "lofi, rainy night" --instrumental --dry-run
node scripts/gen-music.mjs --model suno-v6 --prompt "warm city pop for a cafe" --instrumental --out bgm/
node scripts/gen-music.mjs --model suno-v6 --lyrics-file lyrics.txt --style "mandopop, clear female vocal" --voice f
node scripts/gen-music.mjs --resume <task_id> --model suno-v6      # re-fetch, no re-charge
node scripts/stems.mjs --audio-id <id>                             # vocals + instrumental split
node scripts/timing.mjs --audio-id <id> --lyric-file lyrics.txt    # word-level timeline / LRC (free)
```

Measured: `suno-v6` instrumental run → 2 tracks (164s / 165s, 48kHz stereo), 38s wall clock, **0.56 credits**. The first real run also exposed a budgeting defect — when the provider returns no `cost`, spend was counted as 0.00 and the monthly credit gate was inert — fixed and covered by an offline regression test ([PR #4](https://github.com/x-rush/music-forge/pull/4)).

Why it exists: music APIs bill per credit/subscription and return *two* candidates per request, so an agent needs to treat a request as (submit → poll → deliver 2 candidates → cost) rather than a single call. This engine adds post-actions that are cheaper than regenerating (extend, speed with pitch preservation, section replacement, SFX), plus stems and word-level timing for music-video work.

By [@xrushai](https://x.com/xrushai) · [x-rush.ai](https://x-rush.ai) · 中文文档见下方

---

多通道 AI 音乐生成引擎（AI coding agent 用）：完整人声歌曲、纯音乐 BGM、自定义歌词（中英文）。
与 [image-forge](https://github.com/x-rush/image-forge) / [video-forge](https://github.com/x-rush/video-forge) 同族，共享 [forge-core](https://github.com/x-rush/forge-core)；模型/操作/参数/价格在 `models.json`（registry v2）——**加模型或参数是改 JSON，不改代码**。

## Install (Agent Skills channel)

```bash
npx skills add x-rush/music-forge -y        # installs into .agents/skills/ for Claude Code, Codex, Cursor, Copilot, Gemini CLI, Cline, …
```

Verify the CLI is installed and find the entry points before spending anything:

```bash
node .agents/skills/music-forge/scripts/verify.mjs   # offline, no API keys
node .agents/skills/music-forge/scripts/gen-music.mjs --check    # zero-cost credential probe
```


## 通道与模型

| 通道 | 模型 | 鉴权 | 计费 | 状态 |
|---|---|---|---|---|
| AceDataCloud（Suno 中转） | `suno-v6`、`suno-v6-mini` | `ACEDATA_SUNO_API_KEY` | 积分（generate 0.56 / max_mode 1.12） | 已实测 |
| useapi.net（自有 Mureka 订阅） | `mureka-v95`、`mureka-o2` | `USEAPI_TOKEN` | 自有套餐额度（估 ≈$0.018/首） | 已实测 |

> 两条通道均为第三方中转（非官方直连）：AceDataCloud 转售 Suno 兼容能力；useapi.net 驱动**你自己的** Mureka 订阅（另有 useapi 订阅费）。价格/可用性可能变化，key 自备、风险自担。

## 安装

```bash
git clone https://github.com/x-rush/music-forge.git ~/.agents/skills/music-forge
export ACEDATA_SUNO_API_KEY=...   # platform.acedata.cloud（也接受旧名 ACEDATA_API_KEY）
export USEAPI_TOKEN=...           # useapi.net
```

零依赖，Node ≥ 18；`ffprobe` 可选（时长校验）。

## 用法

```bash
GEN=~/.agents/skills/music-forge/scripts/gen-music.mjs

node $GEN --list                                                # 目录：模型×通道×操作×参数×价格
node $GEN --model suno-v6 --prompt "轻快城市流行" --instrumental --dry-run   # 预检（无需 key）
node $GEN --model suno-v6 --prompt "轻快城市流行，咖啡馆背景" --instrumental --out bgm/
node $GEN --model suno-v6 --lyrics-file lyrics.txt --title "歌名" --style "mandopop, 清亮女声" --voice f
node $GEN --model mureka-v95 --prompt "lofi hip hop, rainy night" --instrumental
node $GEN --resume <task_id> --model suno-v6                    # 零成本重取
node ~/.agents/skills/music-forge/scripts/budget.mjs --check
```

后期动作：`actions.mjs --op extend|speed|replace-section|sfx|upload|any|api`；分轨 `stems.mjs`；词级时间轴 `timing.mjs`。
参数细节见 `reference/params.md`；通道差异见 `reference/channels.md`。

## 结构

```
music-forge/
├── SKILL.md
├── models.json                  # registry v2：channels[ch].ops[op] = endpoint + inputs + params + price
├── providers/                   # acedata.mjs（异步任务轮询）/ useapi.mjs（job 轮询）
├── lib/                         # vendored forge-core（sha256 锁；同步用 scripts/sync-core.mjs）
├── reference/
│   ├── params.md                # 参数总表（生成物）
│   ├── channels.md              # 双通道对照与字段名映射
│   ├── endpoint-schemas.json    # 17 个端点/action 的权威参数清单
│   └── endpoints.md / prompting.md / lessons.md
└── scripts/
    ├── gen-music.mjs / actions.mjs / stems.mjs / timing.mjs / budget.mjs
    ├── gen-params-doc.mjs       # registry → params.md
    ├── sync-core.mjs            # vendored core 同步（维护者）
    └── verify.mjs               # 离线校验矩阵
```

## 示例

`examples/README.md` 收录四类配方（BGM / 人声歌 / Mureka / 后期动作）与估价口径；注意它是配方而非运行记录（本环境无 acedata/useapi key）。

## 校验

```bash
node scripts/verify.mjs     # registry↔schema、全模型×操作 dry-run、core 哈希、文档卫生
node scripts/gen-params-doc.mjs
```

## Security and trust

Skills run with the permissions of your agent, so here is exactly what this skill does and does not do:

- **Network**: only the generation providers (fal, Replicate, and the music/ASR providers), over HTTPS. No analytics, no telemetry, no third-party endpoints.
- **Files**: writes only to the output directory you pass with `--out`, plus the ledger `scripts/gen-log.jsonl` and budget file `scripts/budget.json`.
- **Credentials**: read from environment variables, a gitignored token file, or `~/.dsh/keys/<channel>`. They are never logged, never written into artifacts, and never sent anywhere except the provider they belong to.
- **Money**: every paid call is preceded by an estimate; `--dry-run` and `--check` are free and offline; a monthly budget can hard-block (exit 2).
- **No shell-out beyond `ffmpeg`/`ffprobe`** for local media work, invoked with argument arrays (never string concatenation).

Audit the code before installing: it is a few hundred lines of plain ESM per script, no dependencies, no build step.


## 说明

- 积分/额度估算以平台为准；响应含 `cost` 时以实扣记账。
- 密钥只放环境变量或被 gitignore 的 token 文件；泄露请立即轮换。
- License: MIT
