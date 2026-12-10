# 参数总表（`scripts/gen-params-doc.mjs` 生成，勿手改）

> 参数名=通道字段名；CLI 用专用旗标（--prompt/--lyrics/--title/--style/--instrumental/--voice/--duration/…）或 `--advanced-json`。
> 权威 schema 在 `reference/endpoint-schemas.json`；`--dry-run` 可在无 key 情况下预检。

## suno-v6 — Suno chirp-v6

**适用**：人声成品歌首选：中英文歌词咬字好、style 标签跟随度最高
**默认通道**：acedata

### acedata（优先级 1）

**长度限制**：lyric_max_chars=5000 · title_max_chars=100 · style_max_chars=1000 · duration_seconds=10,360

**价格**：max_mode=false → 0.56 credits · max_mode=true → 1.12 credits
（平台积分计费：generate 0.56 credits / max_mode 1.12；响应含 cost 时以实扣为准）

#### acedata · generate → `suno/audios`（action=generate）

**输入槽位**：`prompt`→`prompt` · `lyrics`→`lyric` · `title`→`title` · `style`→`style`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · extend → `suno/audios`（action=extend_song）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · speed → `suno/audios`（action=speed_change）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · replace-section → `suno/audios`（action=replace_section）

**输入槽位**：`audio`→`audio_id` · `lyrics`→`lyric`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · sfx → `suno/audios`（action=sound_effect）

**输入槽位**：`prompt`→`prompt`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · stems → `suno/audios`（action=extract_stem）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · upload → `suno/upload`

**输入槽位**：`audio`→`audio_url`

| 参数 | 规格 |
|---|---|
| `audio_url` | string<br>**必填** |
| `mode` | enum: "standard" / "enhanced" |
| `name` | string |

#### acedata · any → `suno/audios`
> 21 个 action 全参数透传（逐键 schema 守门）

| 参数 | 规格 |
|---|---|
| `action` | — |
| `model` | — |
| `prompt` | string |
| `custom` | boolean |
| `lyric` | string |
| `lyric_prompt` | string |
| `title` | string |
| `style` | string |
| `instrumental` | boolean |
| `negative_tags` | string |
| `vocal_gender` | enum: "f" / "m" |
| `duration` | number |
| `weirdness` | number |
| `style_influence` | number |
| `audio_weight` | number |
| `variety` | enum: "off" / "normal" / "high" / "extra" / "max" |
| `max_mode` | boolean |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · api → `suno/*`
> 15 个 /suno 端点全量透传

_无额外参数（或全量透传，见 schema）_

#### acedata · timing → `suno/timing`

**输入槽位**：`audio`→`audio_id` · `lyrics`→`lyric`

| 参数 | 规格 |
|---|---|
| `audio_id` | string<br>**必填** |

## suno-v6-mini — Suno chirp-v6-mini

**适用**：v6 轻量档：草稿与快速迭代；官方推荐正式成品优先 suno-v6（2026.09.09 与 v6 同批上线）
**默认通道**：acedata

### acedata（优先级 1）

**长度限制**：lyric_max_chars=5000 · title_max_chars=100 · style_max_chars=1000 · duration_seconds=10,360

**价格**：max_mode=false → 0.56 credits · max_mode=true → 1.12 credits
（平台积分计费：generate 0.56 credits / max_mode 1.12；响应含 cost 时以实扣为准）

#### acedata · generate → `suno/audios`（action=generate）

**输入槽位**：`prompt`→`prompt` · `lyrics`→`lyric` · `title`→`title` · `style`→`style`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · extend → `suno/audios`（action=extend_song）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · speed → `suno/audios`（action=speed_change）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · replace-section → `suno/audios`（action=replace_section）

**输入槽位**：`audio`→`audio_id` · `lyrics`→`lyric`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · sfx → `suno/audios`（action=sound_effect）

**输入槽位**：`prompt`→`prompt`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · stems → `suno/audios`（action=extract_stem）

**输入槽位**：`audio`→`audio_id`

| 参数 | 规格 |
|---|---|
| `action` | — |
| `lyric_prompt` | string |
| `audio_weight` | number |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · upload → `suno/upload`

**输入槽位**：`audio`→`audio_url`

| 参数 | 规格 |
|---|---|
| `audio_url` | string<br>**必填** |
| `mode` | enum: "standard" / "enhanced" |
| `name` | string |

#### acedata · any → `suno/audios`
> 21 个 action 全参数透传（逐键 schema 守门）

| 参数 | 规格 |
|---|---|
| `action` | — |
| `model` | — |
| `prompt` | string |
| `custom` | boolean |
| `lyric` | string |
| `lyric_prompt` | string |
| `title` | string |
| `style` | string |
| `instrumental` | boolean |
| `negative_tags` | string |
| `vocal_gender` | enum: "f" / "m" |
| `duration` | number |
| `weirdness` | number |
| `style_influence` | number |
| `audio_weight` | number |
| `variety` | enum: "off" / "normal" / "high" / "extra" / "max" |
| `max_mode` | boolean |
| `audio_id` | string |
| `continue_at` | number |
| `persona_id` | string |
| `mashup_audio_ids` | array |
| `replace_section_start` | number |
| `replace_section_end` | number |
| `replace_section_result_mode` | enum: "full_song" / "candidates" |
| `underpainting_start` | number |
| `underpainting_end` | number |
| `overpainting_start` | number |
| `overpainting_end` | number |
| `samples_start` | number |
| `samples_end` | number |
| `stem_type` | string |
| `audio_format` | enum: "mp3" |
| `speed_multiplier` | number |
| `keep_pitch` | boolean |
| `sound` | string |
| `sound_type` | enum: "one-shot" / "loop" |
| `bpm` | number |
| `key` | string |
| `audio_urls` | array |
| `variation_category` | enum: "high" / "normal" / "subtle" |
| `callback_url` | string |
| `async` | boolean |

#### acedata · api → `suno/*`
> 15 个 /suno 端点全量透传

_无额外参数（或全量透传，见 schema）_

#### acedata · timing → `suno/timing`

**输入槽位**：`audio`→`audio_id` · `lyrics`→`lyric`

| 参数 | 规格 |
|---|---|
| `audio_id` | string<br>**必填** |

## mureka-v95 — Mureka V9.5

**适用**：走自有订阅控成本的全功能歌曲生成；同家族支持语音克隆（speech 接口，视频配音备用）
**默认通道**：useapi

### useapi（优先级 2）

**价格**：{"per_song_usd_est":0.018,"unit":"Mureka 套餐额度（一次生成 2 首记 2）"}


#### useapi · generate → `/v1/mureka/music/create`

**输入槽位**：`prompt`→`prompt` · `lyrics`→`lyrics` · `title`→`title`

_无额外参数（或全量透传，见 schema）_

## mureka-o2 — Mureka O2

**适用**：Mureka 旗舰档：复杂编曲与人声表现优先于成本
**默认通道**：useapi

### useapi（优先级 2）

**价格**：{"per_song_usd_est":0.018,"unit":"Mureka 套餐额度（一次生成 2 首记 2）"}


#### useapi · generate → `/v1/mureka/music/create`

**输入槽位**：`prompt`→`prompt` · `lyrics`→`lyrics` · `title`→`title`

_无额外参数（或全量透传，见 schema）_

## endpoint-schemas 覆盖

| 端点 | 参数数 | 必填 |
|---|---|---|
| suno-audios | 42 | — |
| suno-lyrics | 2 | prompt |
| suno-mashup-lyrics | 2 | lyrics_a, lyrics_b |
| suno-persona | 3 | audio_id |
| suno-voices | 3 | audio_url |
| suno-wav | 2 | audio_id |
| suno-mp3 | 3 | audio_id |
| suno-mp4 | 1 | audio_id |
| suno-midi | 2 | audio_id |
| suno-style | 1 | prompt |
| suno-vox | 3 | audio_id |
| suno-upload | 3 | audio_url |
| suno-tasks | 1 | id |
| suno-timing | 2 | audio_id, lyric |
| suno-custom-models | 7 | action |
| useapi-mureka-create | 5 | — |
