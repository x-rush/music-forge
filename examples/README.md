# examples — 配方（命令 + 参数 + 估价）

> 本文件是**配方**，不是运行记录：本次迁移环境没有 acedata/useapi 的 key，未做新的真实出歌回归
> （历史实测见 `reference/live-verified.md`）。下面的估价来自 registry 的 price tiers。

## 1. 纯音乐 BGM（最省路径）

```bash
node scripts/gen-music.mjs --model suno-v6 --prompt "轻快的城市流行，适合咖啡馆背景" --instrumental --out bgm/
```

| 项 | 值 |
|---|---|
| 通道 / 操作 | acedata · generate（`suno/audios`，action=generate） |
| 估价 | 0.56 credits（不传 `--max-mode`） |
| 提示 | 灵感模式自动写词；BGM 建议 `--instrumental`，避免人声干扰口播 |

## 2. 完整人声歌曲（custom 模式，用户给词）

```bash
node scripts/gen-music.mjs --model suno-v6 --lyrics-file lyrics.txt \
  --title "歌名" --style "mandopop, 清亮女声" --voice f
```

| 项 | 值 |
|---|---|
| 通道 | acedata · custom（`custom:true` + `lyric`） |
| 估价 | 0.56 credits（`--max-mode` 为 1.12） |
| 提示 | 歌词结构标签写全（`[Verse]`/`[Chorus]`）；style 只放标签不放整句；一次通常回 2 个候选 |

## 3. Mureka（自有订阅，一次回 2 首）

```bash
node scripts/gen-music.mjs --model mureka-v95 --prompt "lofi hip hop, rainy night" --instrumental
```

| 项 | 值 |
|---|---|
| 通道 | useapi（`/v1/mureka/music/create`；instrumental 自动路由 create-instrumental） |
| 估价 | ≈$0.018/首（按自有套餐额度折算），**一次扣 2 首额度** |

## 4. 预检与零成本操作

```bash
node scripts/gen-music.mjs --model suno-v6 --prompt "…" --dry-run     # 不提交、不需要 key
node scripts/gen-music.mjs --list                                     # 机器可读目录（模型×通道×操作×参数×价格）
node scripts/gen-music.mjs --resume <task_id> --model suno-v6         # 只下载、不重复扣费
```

## 5. 后期动作（比整首重生成省 credits）

```bash
# 续写（歌短视频长）
node scripts/actions.mjs --op extend --audio-id <id> --continue-at 120
# 局部改词（只改指定秒数范围）
node scripts/actions.mjs --op replace-section --audio-id <id> --lyric 全词.txt \
  --section-prompt "新的这一段" --start 60 --end 90
# 分轨（人声 + 纯伴奏）
node scripts/stems.mjs --audio-id <id>
# 词级时间轴（免费）
node scripts/timing.mjs --audio-id <id> --lyric-file lyrics.txt
```

## 结论（选通道）

- 需要**精确风格/多候选/人声性别/时长控制** → acedata（Suno 参数面更全）
- 已有 **Mureka 订阅**、想摊薄成本 → useapi（注意一次扣 2 首）
- 草稿用 `suno-v6-mini`，成品再上 `suno-v6` + `--max-mode`
