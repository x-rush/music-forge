# music-forge

多通道 AI 音乐生成引擎（AI coding agent 用）：完整人声歌曲、纯音乐 BGM、自定义歌词（中英文）。
与 [image-forge](https://github.com/x-rush/image-forge) / [video-forge](https://github.com/x-rush/video-forge) 同族，共享 [forge-core](https://github.com/x-rush/forge-core)；模型/操作/参数/价格在 `models.json`（registry v2）——**加模型或参数是改 JSON，不改代码**。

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

## 说明

- 积分/额度估算以平台为准；响应含 `cost` 时以实扣记账。
- 密钥只放环境变量或被 gitignore 的 token 文件；泄露请立即轮换。
- License: MIT
