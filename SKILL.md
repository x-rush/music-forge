---
name: music-forge
description: "Generate music from any coding agent: full songs with vocals or instrumental BGM via Suno (AceDataCloud) and Mureka (useapi), with post-actions, stems and word-level timing. 多通道 AI 音乐生成引擎（Suno via AceDataCloud + Mureka via useapi.net）——完整人声歌曲、纯音乐 BGM、自定义歌词（中英文皆可）。当用户要求生成或创作音乐、歌曲、背景音乐、BGM、主题曲、片尾曲、jingle，或提到 音乐、配乐、背景音乐、写歌、生成歌曲、主题曲、片尾曲、歌词、伴奏、纯音乐、suno、mureka 时使用——即使没有说\"生成\"。需要 ACEDATA_SUNO_API_KEY 或 USEAPI_TOKEN；零依赖，Node ≥ 18。模型/操作/参数/价格统一在 models.json（registry v2）。"
---

# music-forge — 多通道音乐生成引擎

通过两条通道生成完整歌曲与纯音乐 BGM：**AceDataCloud（Suno 中转）** 与 **useapi.net（Mureka 中转）**。
模型、操作（generate/extend/speed/replace-section/sfx/stems/upload/timing…）、参数规格、价格全在 `models.json`（registry v2）——**加模型/参数=改 JSON，不改代码**。

## 安装与鉴权

```bash
git clone https://github.com/x-rush/music-forge ~/.agents/skills/music-forge
export ACEDATA_SUNO_API_KEY=...   # AceDataCloud（Suno）
export USEAPI_TOKEN=...           # useapi.net（Mureka，走自有订阅）
# 或 token 文件：providers/token.txt / providers/useapi-token.txt（已 gitignore）
```

密钥只放环境变量或被 gitignore 的 token 文件，**绝不写进任何文件、提交、文档或日志**。

## 入口

- `<skill>/scripts/gen-music.mjs` — 生成 CLI（提交 → 轮询 → 下载 → 校验 → 记账；支持 `--resume`、`--dry-run`）
- `<skill>/scripts/actions.mjs` — 高频动作：extend / speed / replace-section / sfx / upload / `any`（/suno/audios 全 action 透传）/ `api`（15 个 /suno 端点透传）
- `<skill>/scripts/stems.mjs` — 音轨分离（人声 + 纯伴奏 BGM）
- `<skill>/scripts/timing.mjs` — 歌词词级时间轴（LRC，免费）
- `<skill>/scripts/budget.mjs` — 双轴预算报表（acedata credits / useapi 美元）
- `<skill>/scripts/harvest-fal.mjs` 等共享采集/校验工具见 `lib/`（vendored `forge-core`）
- `<skill>/models.json` — registry v2：`channels.<provider>.ops.<op>` = endpoint + inputs + params + price
- `<skill>/reference/` — `params.md`（生成物）、`channels.md`、`endpoints.md`、`prompting.md`、`lessons.md`

## 快速开始

```bash
GEN=<skill>/scripts/gen-music.mjs

# 0) 预检（不提交、不需要 key）
node $GEN --model suno-v6 --prompt "轻快的城市流行" --dry-run
node $GEN --check --model suno-v6                         # 体检：确认渠道密钥可用（零成本，不提交任务）

# 1) 纯音乐 BGM（Suno 灵感模式）
node $GEN --model suno-v6 --prompt "轻快的城市流行，适合咖啡馆背景" --instrumental --out bgm/

# 2) 完整人声歌曲（custom 模式）
node $GEN --model suno-v6 --lyrics-file lyrics.txt --title "歌名" --style "mandopop, 清亮女声" --voice f

# 3) Mureka（自有订阅，一次回 2 首）
node $GEN --model mureka-v95 --prompt "lofi hip hop, rainy night" --instrumental

# 4) 中断恢复（凭任务 id 只下载、不重复扣费）
node $GEN --resume <task_id> --model suno-v6

# 5) 后期动作 / 分轨 / 时间轴 / 预算
node <skill>/scripts/actions.mjs --op extend --audio-id <id> --continue-at 120
node <skill>/scripts/stems.mjs --audio-id <id>
node <skill>/scripts/timing.mjs --audio-id <id> --lyric-file lyrics.txt
node <skill>/scripts/budget.mjs --check
```

## 工作流

1. **预算**：会话首次生成前 `budget.mjs --check`；CLI 提交前也有本地预算门（acedata 按 credits、useapi 按美元）。
2. **确认意图**（用户已说清则跳过）：① 有词歌 or 纯音乐 ② 语言与曲风 ③ 时长 ④ 用途（BGM 循环 / 成品主题曲）。
3. **选模型/通道**：人声成品 → `suno-v6`；草稿/省 credits → `suno-v6-mini`；自有 Mureka 订阅 → `mureka-v95`；纯音乐 → `--instrumental`。价格与通道差异见 `reference/channels.md`。
4. **歌词路由**：用户给词 → 直接 custom；用户给灵感想要词 → 按 `prompting.md` 起草并**先确认再出歌**；想直接听 → 灵感模式（自动词在 `meta.json` 的 `tracks[].lyrics`）。
5. **`--dry-run` 预检**：确认端点、请求体、credits 估价，无需 key。
6. **一次生成 → 试听校验（大小 + ffprobe 时长）→ 交付让用户挑**；迭代前告知成本。
7. **后期动作**：续写 extend、变速 speed(keep_pitch)、改段落 replace-section（比整首重生成省 credits）、音效 sfx、其他 action 用 `any`；分离伴奏 `stems`，词级时间轴 `timing`。
8. **配视频**：`timing.mjs` 出 LRC + `stems.mjs` 出伴奏，交给 video-forge 合成。

## 关键规则

- Suno `duration` 是倾向值不是硬上限；一次任务常回 2 个候选，全部交给用户挑。
- 长度上限：lyrics 5000（v4.5+）、style 1000、title 100——以 `models.json` 的 `limits` 为准，超限先精简。
- `--style` 单独用时被并入 prompt；要精确风格控制就配歌词走 custom。
- useapi 一次生成回 2 首、按 2 首扣额度；job 只保留 7 天。
- 两条通道都是第三方中转（非官方直连），存在调价/风控风险；key 自备、不进仓库。
- 全通道异步：提交即回任务 id，中断用 `--resume <task_id>` 零成本重取。

## 注册表与扩展

- **加模型/操作**：在 `models.json` 的 `channels.<ch>.ops` 加条目（endpoint + inputs 槽位 + params 规格 + price）→ `--dry-run` 校验 → 冒烟一次。
- **加参数**：在对应 `params` 加一行；或直接走 `--advanced-json`（逐键对照 `reference/endpoint-schemas.json` 守门）。
- **校验**：`node scripts/verify.mjs`（registry↔schema、全模型×操作 dry-run、core 哈希、文档卫生）。

## 边界

- 仅用于内容生产——不要把密钥或渠道调用接进交付产品代码。
- 商用发布注意 Suno/Mureka 授权条款；中转渠道权益可能与官方订阅不同。
- 本 skill 只出音频；画面生成与合成属 video-forge。
