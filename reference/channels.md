# 通道对照（AceDataCloud / useapi）

| 维度 | acedata（Suno 中转） | useapi（Mureka 中转） |
|---|---|---|
| 鉴权 | `ACEDATA_SUNO_API_KEY`（或 `ACEDATA_API_KEY`） | `USEAPI_TOKEN` |
| 提交 | `POST /suno/audios`（`async:true` 立即回 task_id） | `POST /v1/mureka/music/create` + 轮询 jobs |
| 每次返回 | 通常 2 个候选 | 2 首（按 2 首扣额度） |
| 计费 | 积分：generate 0.56 credits / max_mode 1.12 | 自有 Mureka 套餐额度（估 ≈$0.018/首） |
| 时长 | 10–360s（倾向值） | 约 45s/首 |
| 结果保留 | 文档未注明（出活立即下载） | job 7 天 |
| 可用操作 | generate / extend / speed / replace-section / sfx / stems / upload / timing / any / api | generate（instrumental 自动路由 create-instrumental） |

## 同一语义的字段名

| 语义 | acedata | useapi |
|---|---|---|
| 灵感描述 | `prompt` | `prompt` |
| 歌词 | `lyric`（custom=true 时） | `lyrics` |
| 歌名 | `title` | `title` |
| 风格标签 | `style`（<=1000） | 无独立字段（并入 prompt） |
| 纯音乐 | `instrumental` | `instrumental`（自动路由 create-instrumental） |
| 人声性别 | `vocal_gender` f/m | 无 |
| 时长 | `duration` 10–360 | 无 |
| 实验度/风格遵循 | `weirdness`、`style_influence` | 无 |
| 候选多样性 | `variety` off/normal/high/extra/max | 无 |
| 增强档 | `max_mode`（0.56→1.12 credits） | 无 |
| 模型 | `model`（chirp-v6 等） | `model`（V9.5 等） |

## 计费记账口径（2026-12-11 实测修正）

- acedata 响应**经常不带** `cost.amount` → 账本写 `cost_credits: null` + `est_credits`（按 registry 价格档）。
- `budget.mjs` 与 `gen-music` 的预算门必须用 `cost_credits ?? est_credits ?? 0` 汇总；**只看 cost_credits 会把花费算成 0**，月预算门失效（已修复并有离线回归用例）。
- 需要更精确时以 platform.acedata.cloud 后台为准。

## 选择建议

- 需要**精确风格/多候选/人声性别/时长控制** → acedata。
- 已有 **Mureka 订阅**、想摊薄成本 → useapi（注意一次扣 2 首额度）。
- 草稿期用 `suno-v6-mini` + 不传 `max_mode`；成品再上 `suno-v6` + `max_mode`。
- 改局部歌词用 `actions --op replace-section`，比整首重生成省 credits。

## 生成前体检（`--check`，零成本）

```bash
node scripts/gen-music.mjs --check
```

- acedata：`POST /suno/tasks`（假 id）→ **200 = key 有效 / 401 = 无效**（不会创建任务、不计费）
- useapi：无公开只读端点，只确认密钥存在（`optional: true`，未配置时只提示，不判失败）
- 必选渠道不可用 → **exit 2**（可直接阻断批量）
