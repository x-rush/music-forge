#!/usr/bin/env node
// music-forge 生成入口 — 单命令出歌：提交 → 等待 → 下载 → 记账
// 用法：
//   node gen-music.mjs --model suno-v6 --prompt "轻快的城市流行" --out ./out
//   node gen-music.mjs --model suno-v6 --lyrics-file song.txt --title "标题" --style "mandopop, 清亮女声"
//   node gen-music.mjs --model mureka-v95 --prompt "lofi hip hop" --instrumental
//   node gen-music.mjs --resume <jobid> --provider useapi --model mureka-v95   # 重取 useapi 任务只下载
//   node gen-music.mjs --report                                                # 本机账本报表
// 零依赖，Node >= 18。账本：脚本旁 gen-log.jsonl（每次成功生成追加一行）。

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = dirname(HERE);
const REGISTRY = JSON.parse(readFileSync(join(SKILL, "models.json"), "utf8"));
const LOG = process.env.FORGE_LOG ?? join(HERE, "gen-log.jsonl");
const BUDGET = process.env.FORGE_BUDGET ?? join(HERE, "budget.json");

const die = (msg, code = 2) => { console.error(`❌ ${msg}`); process.exit(code); };
const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const hasFlag = (name) => process.argv.includes(`--${name}`);

// ---------- 参数 ----------
if (hasFlag("report")) { execFileSync(process.execPath, [join(HERE, "budget.mjs")], { stdio: "inherit" }); process.exit(0); }
if (process.argv.includes("--help") || !process.argv[2]) {
  console.log(`music-forge gen-music — 生成音乐（Suno via AceDataCloud / Mureka via useapi）

必选（二选一）:
  --model <alias>     模型别名，见 models.json（${Object.keys(REGISTRY.models).join(", ")}）
  --resume <task_id>  重取任务（acedata task_id / useapi jobid，只下载不重复扣费）

生成参数:
  --prompt <text>     灵感模式描述（无歌词时必填）
  --lyrics <text>     自定义歌词（触发 Suno custom 模式）
  --lyrics-file <p>   歌词从文件读（推荐，免 shell 转义）
  --title <text>      歌名
  --style <text>      风格标签（Suno custom 模式；灵感模式下并入 prompt）
  --instrumental      纯音乐
  --voice <f|m>       人声性别（Suno 4.5+）
  --duration <sec>    期望时长 10-360（倾向值非硬上限）
  --negative-tags     反向风格标签（Suno）
  --weirdness 0-1     实验度（BGM 0.2-0.4 / 主流 0.4-0.6 / 先锋 0.7+）
  --style-influence 0-1  style 标签遵循度（要贴标签 0.6+）
  --variety <档>      候选多样性 off|normal|high|extra|max
  --max-mode          增强档：更长更完整，1.12 credits（普通 0.56）
  --advanced-json <p> 合并进请求体的 JSON 文件（键名逐个对照 reference/endpoint-schemas.json 校验，未知键硬报错）
  --out <dir>         输出目录（默认 ./music-output/<时间戳>-<别名>/）
  --list              机器可读目录（模型×通道×操作×参数×价格）
  --dry-run           只组装+校验+估价，不提交、不需要 key
  --report            查看账本报表`);
  process.exit(0);
}

if (hasFlag("list")) {
  const cat = Object.fromEntries(Object.entries(REGISTRY.models).map(([a, m]) => [a, {
    vendor: m.vendor, model: m.model, best_for: m.best_for, pick: m.pick,
    channels: Object.fromEntries(Object.entries(m.channels).map(([ch, c]) => [ch, { priority: c.priority, model_id: c.model_id ?? c.model, price: c.price, limits: c.limits, ops: Object.fromEntries(Object.entries(c.ops ?? {}).map(([op, oc]) => [op, { endpoint: oc.endpoint, action: oc.action, inputs: oc.inputs, params: oc.params }])) }])),
  }]));
  console.log(JSON.stringify({ generated_from: 'models.json', schema_version: REGISTRY.schema_version, howto: 'params 的键就是通道字段名；CLI 有专用旗标，其余走 --advanced-json（逐键 schema 守门）。', models: cat }, null, 1));
  process.exit(0);
}


// ---------- 体检（零成本：只读探测，不提交任务） ----------
if (hasFlag("check")) {
  const result = await probeChannels();
  process.exit(result);
}

const alias = arg("model");
const modelDef = REGISTRY.models[alias];
if (!modelDef) die(`未知模型别名 "${alias}"，可选：${Object.keys(REGISTRY.models).join(", ")}`);
const providerName = arg("provider") || modelDef.pick?.default || Object.keys(modelDef.channels)[0];
const channel = modelDef.channels[providerName];
const providerDef = REGISTRY.providers[providerName];
if (!channel || !providerDef) die(`模型 ${alias} 未在渠道 ${providerName} 上架`);
const opCfg = channel.ops?.generate;
if (!opCfg) die(`渠道 ${providerName} 未声明 generate 操作（见 models.json channels.ops）`);

const prompt = arg("prompt");
const lyrics = arg("lyrics") ?? (arg("lyrics-file") ? readFileSync(resolve(arg("lyrics-file")), "utf8") : undefined);
const title = arg("title");
const style = arg("style");
const instrumental = hasFlag("instrumental");
const voice = arg("voice");
const duration = arg("duration") ? Number(arg("duration")) : undefined;
const negativeTags = arg("negative-tags");
  const advancedJson = arg("advanced-json") ? JSON.parse(readFileSync(resolve(arg("advanced-json")), "utf8")) : undefined;
  // [live 2026-10-13] advanced-json 键名守门：对照 schema 存档逐键校验，未知键硬错
  // （防自造参数名被 API 静默忽略→参数不生效还照常扣费；权威清单 reference/endpoint-schemas.json）
  if (advancedJson) {
    const SCHEMAS = JSON.parse(readFileSync(join(SKILL, "reference", "endpoint-schemas.json"), "utf8"));
    const entry = SCHEMAS[providerName === "acedata" ? "suno-audios" : "useapi-mureka-create"];
    const props = entry?.properties ?? {};
    const unknown = Object.keys(advancedJson).filter((k) => !(k in props));
    if (unknown.length) die(`--advanced-json 含未登记参数名: ${unknown.join(", ")}\n   ${providerName} 已知参数: ${Object.keys(props).join(", ")}\n   权威清单: reference/endpoint-schemas.json`);
    for (const [k, v] of Object.entries(advancedJson)) {
      const def = props[k];
      if (def?.enum && v != null && !def.enum.includes(v) && !def.enum.includes(String(v))) {
        die(`参数 ${k}=${JSON.stringify(v)} 不在枚举 ${JSON.stringify(def.enum)} 内`);
      }
    }
  }
const resumeJob = arg("resume");
const dryRun = hasFlag("dry-run");


if (!resumeJob && !prompt && !lyrics) die("缺 --prompt 或 --lyrics / --lyrics-file（总得告诉它写什么歌）");

// ---------- 鉴权（env 优先，退 gitignored token 文件；绝不写入任何文件/日志） ----------
const authEnvNames = Array.isArray(providerDef.auth_env) ? providerDef.auth_env : [providerDef.auth_env];
let apiKey = authEnvNames.map((n) => process.env[n]).find(Boolean);
if (!apiKey && providerDef.auth_file) {
  const p = join(SKILL, providerDef.auth_file);
  if (existsSync(p)) apiKey = readFileSync(p, "utf8").trim();
}
if (!apiKey && !dryRun) {
  const hint = `设环境变量 ${authEnvNames.join(" 或 ")}` + (providerDef.auth_file ? `，或写入 ${providerDef.auth_file}（已 gitignore）` : "");
  die(`缺少鉴权：${hint}`);
}

// 体检：acedata 用 POST /suno/tasks（假 id）→ 200=key 有效 / 401=无效；useapi 无只读端点 → 仅检查密钥存在
function channelKeyPaths(ch) {
  const def = REGISTRY.providers[ch] ?? {};
  const paths = [];
  if (def.auth_file) paths.push(join(SKILL, def.auth_file));
  paths.push(join(homedir(), ".dsh", "keys", ch));
  return paths;
}
function channelAuthText(ch) {
  const def = REGISTRY.providers[ch] ?? {};
  const names = Array.isArray(def.auth_env) ? def.auth_env : [def.auth_env].filter(Boolean);
  return names.join(" / ") || "未知变量";
}
async function probeChannels() {
  // 必选渠道 = 至少一个模型的 pick.default；其余（如 useapi/Mureka 自有订阅）为可选，缺 key 只提示
  const required = new Set(Object.values(REGISTRY.models ?? {})
    .map((m) => m.pick?.default)
    .filter((ch) => ch && !(REGISTRY.providers?.[ch] ?? {}).optional));
  const channels = Object.keys(REGISTRY.providers ?? {});
  console.log("🔍 渠道体检（零成本：不提交任何生成任务）");
  let bad = 0, optionalMissing = 0;
  for (const ch of channels) {
    const def = REGISTRY.providers[ch] ?? {};
    const names = Array.isArray(def.auth_env) ? def.auth_env : [def.auth_env].filter(Boolean);
    let key = null, src = "none";
    for (const n of names) if (process.env[n]) { key = process.env[n]; src = `env:${n}`; break; }
    if (!key) for (const f of channelKeyPaths(ch)) {
      if (existsSync(f)) { const t = readFileSync(f, "utf8").trim().split(/\r?\n/)[0].trim(); if (t) { key = t; src = `file:${f}`; break; } }
    }
    if (!key) {
      if (required.has(ch)) { bad++; console.log(`  ✗ ${ch}: 未找到密钥（${channelAuthText(ch)}；也可放 ~/.dsh/keys/${ch}）`); }
      else { optionalMissing++; console.log(`  - ${ch}: 未配置（可选渠道，走自有订阅时再配）`); }
      continue;
    }
    if (ch === "acedata") {
      try {
        const r = await fetch(`${def.base_url ?? "https://api.acedata.cloud"}/suno/tasks`, {
          method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ id: "00000000-0000-0000-0000-000000000000", task_id: "00000000-0000-0000-0000-000000000000" }),
          signal: AbortSignal.timeout(20_000),
        });
        if (r.status === 401 || r.status === 403) { bad++; console.log(`  ✗ acedata: 密钥无效（HTTP ${r.status}）  (${src})`); }
        else console.log(`  ✓ acedata: key 有效（HTTP ${r.status}，探测未提交任务）  (${src})`);
      } catch (e) { bad++; console.log(`  ✗ acedata: 探测失败（可能是网络）— ${e.message.slice(0, 100)}  (${src})`); }
    } else {
      console.log(`  · ${ch}: 已配置（无只读校验端点，未做网络探测）  (${src})`);
    }
  }
  if (bad) console.log(`\n❌ ${bad} 个必选渠道不可用${optionalMissing ? `（另有 ${optionalMissing} 个可选渠道未配置）` : ""}`);
  else console.log(`\n✅ 必选渠道密钥就绪${optionalMissing ? `（${optionalMissing} 个可选渠道未配置）` : ""}`);
  return bad ? 2 : 0;
}

// ---------- 预算门（超支 exit 2，与 image-forge 同语义） ----------
function budgetCheck() {
  const conf = existsSync(BUDGET) ? JSON.parse(readFileSync(BUDGET, "utf8")) : null;
  if (!conf) return;
  const entries = existsSync(LOG)
    ? readFileSync(LOG, "utf8").split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean)
    : [];
  const now = new Date();
  const month = entries.filter((e) => { const d = new Date(e.ts); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth(); });
  if (conf.monthly_usd && month.filter((e) => e.provider === "useapi").reduce((s, e) => s + (e.est_usd ?? 0), 0) >= conf.monthly_usd) {
    console.error("⛔ useapi 通道本月估算花费已达月预算上限——继续生成须用户明示同意"); process.exit(2);
  }
  if (conf.monthly_credits && month.filter((e) => e.provider === "acedata").reduce((s, e) => s + (e.cost_credits ?? e.est_credits ?? 0), 0) >= conf.monthly_credits) {
    console.error("⛔ acedata 通道本月积分消耗已达上限——继续生成须用户明示同意"); process.exit(2);
  }
}
if (!dryRun) budgetCheck();

// ---------- 组装渠道参数 ----------
function buildParams() {
  const p = {};
  if (providerName === "acedata") {
    if (lyrics) { p.custom = true; p.lyric = lyrics; if (style) p.style = style; }
    else p.prompt = style ? `${prompt}；风格：${style}` : prompt;
    if (title) p.title = title;
    if (instrumental) p.instrumental = true;
    if (voice) p.vocal_gender = voice;
    if (duration) p.duration = Math.min(360, Math.max(10, Math.round(duration)));
    if (negativeTags) p.negative_tags = negativeTags;
    if (arg("weirdness")) p.weirdness = Math.min(1, Math.max(0, Number(arg("weirdness"))));
    if (arg("style-influence")) p.style_influence = Math.min(1, Math.max(0, Number(arg("style-influence"))));
    if (arg("variety")) p.variety = arg("variety");
    if (hasFlag("max-mode")) p.max_mode = true;
  } else if (providerName === "useapi") {
    if (prompt) p.prompt = style ? `${prompt}；风格：${style}` : prompt;
    if (lyrics) p.lyrics = lyrics;
    if (title) p.title = title;
    if (instrumental) p.instrumental = true; // provider 据此路由到 create-instrumental
  }
  return { ...p, ...advancedJson };
}

// ---------- 下载与校验 ----------
function safeName(s, fallback) {
  const n = String(s ?? fallback).replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return n || fallback;
}
function probeDuration(file) {
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" });
    return Number(out.trim()) || undefined;
  } catch { return undefined; }
}
async function downloadTracks(tracks, outDir) {
  mkdirSync(outDir, { recursive: true });
  const files = [];
  for (let i = 0; i < tracks.length; i++) {
    const t = tracks[i];
    const dest = join(outDir, `${String(i + 1).padStart(2, "0")}-${safeName(t.title, "track")}.mp3`);
    const r = await fetch(t.audio_url, { signal: AbortSignal.timeout(120000) });
    if (!r.ok) { console.error(`⚠️ 下载失败 HTTP ${r.status}：${t.audio_url}`); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length < 50 * 1024) console.error(`⚠️ ${dest} 仅 ${(buf.length / 1024).toFixed(0)}KB，疑似残片，请试听确认`);
    writeFileSync(dest, buf);
    const d = probeDuration(dest);
    files.push({ file: dest, bytes: buf.length, duration_s: d ?? t.duration_s });
    console.log(`💾 ${dest}${d ? `（${Math.round(d)}s）` : ""}`);
  }
  return files;
}

// ---------- 主流程 ----------
const provider = await import(`../providers/${providerName}.mjs`);
const onLog = (m) => console.log(`  ${m}`);
const started = Date.now();

try {
let result;
if (resumeJob) {
  console.log(`♻️ 重取 ${providerName} task ${resumeJob}`);
  if (providerName === "useapi") {
    const r = await fetch(`https://api.useapi.net/v1/mureka/jobs/${encodeURIComponent(resumeJob)}`, {
      headers: { authorization: `Bearer ${apiKey}` }, signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) die(`重取失败 HTTP ${r.status}`);
    const j = await r.json();
    if (j.status !== "completed") die(`job 状态 ${j.status}，未完成不能下载`);
    result = { task_id: resumeJob, tracks: (j.response?.songs ?? []).filter((s) => s.mp3_url).map((s) => ({ title: s.title, audio_url: s.mp3_url, cover_url: s.cover, duration_s: s.duration_milliseconds / 1000 })) };
  } else if (providerName === "acedata") {
    result = await provider.resume({ task_id: resumeJob, apiKey, onLog });
  } else {
    die(`--resume 暂不支持 ${providerName} 通道`);
  }
} else {
  const params = buildParams(); // 含 advanced-json 键名守门
  const endpoint = opCfg.endpoint ?? channel.endpoint;
  if (dryRun) {
    const credits = channel.price?.tiers?.find((t) => t.criteria?.max_mode !== undefined && String(t.criteria.max_mode) === String(String(!!hasFlag('max-mode'))))?.credits ?? null;
    console.log(`📤 ${providerName}:generate → ${endpoint}（dry-run，不提交）`);
    console.log('🧪 DRY RUN 请求体:\n' + JSON.stringify({ model: channel.model_id ?? channel.model, ...params }, (k, v) => (typeof v === 'string' && v.length > 200 ? v.slice(0, 200) + '…' : v), 1));
    if (credits != null) console.log(`💳 估算 ${credits} credits（账面口径；实扣以平台为准）`);
    process.exit(0);
  }
  console.log(`📤 ${endpoint} ← [${Object.keys(params).join(", ")}]`);
  result = await provider.generate({ model: channel, endpoint: opCfg.endpoint ?? channel.endpoint, params, apiKey, onLog });
}

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outDir = resolve(arg("out") || `music-output/${stamp}-${alias}`);
  const files = await downloadTracks(result.tracks, outDir);
  if (!files.length) die("没有成功下载的曲目");

  writeFileSync(join(outDir, "meta.json"), JSON.stringify({
    skill: "music-forge", provider: providerName, model_alias: alias, model_id: channel.model_id ?? channel.model,
    task_id: result.task_id, requested: buildParams(), tracks: result.tracks, files, finished_at: new Date().toISOString(),
  }, null, 2));

  // ---------- 记账（ledger 一行一任务；计费口径见 models.json 各渠道 billing） ----------
  const entry = {
    ts: new Date().toISOString(), skill: "music-forge", provider: providerName,
    model: alias, model_id: channel.model_id ?? channel.model, task_id: result.task_id ?? null,
    tracks: files.length, cost_credits: result.cost_credits ?? null,
    param_keys: resumeJob ? undefined : Object.keys(buildParams()),
    est_credits: !resumeJob && result.cost_credits == null ? (channel.price?.tiers?.find((t) => String(t.criteria?.max_mode) === String(String(!!hasFlag('max-mode'))) )?.credits ?? null) : null,
    est_usd: providerName === "useapi" ? (channel.price?.per_song_usd_est ?? 0) * files.length : null,
    seconds: Math.round((Date.now() - started) / 1000),
    prompt: (prompt || lyrics || "").slice(0, 80), out_dir: outDir,
  };
  if (!existsSync(LOG) || !readFileSync(LOG, "utf8").endsWith("\n")) {
    if (existsSync(LOG)) { const c = readFileSync(LOG, "utf8"); writeFileSync(LOG, c.replace(/\n?$/, "\n")); }
  }
  const { appendFileSync } = await import("node:fs");
  appendFileSync(LOG, JSON.stringify(entry) + "\n");

  console.log(`\n✅ ${files.length} 首已就绪（${entry.seconds}s）→ ${outDir}`);
  console.log(`📒 记账：${providerName}/${alias}${entry.cost_credits ? ` · 实扣 ${entry.cost_credits} credits` : entry.est_credits ? ` · 估扣 ${entry.est_credits} credits（响应未带实扣）` : ""}${entry.est_usd ? ` · 估算 $${entry.est_usd.toFixed(3)}` : ""} · 报表：node ${join(HERE, "budget.mjs")}`);
  if (!instrumental && !lyrics && providerName === "acedata") {
    console.log(`💡 灵感模式：Suno 自动写词在 ${join(outDir, "meta.json")}（tracks[].lyrics）——想改词就改完走 custom 模式（--lyrics-file）重跑`);
  }
  if (resumeJob) {
    console.log(`💡 resume 不重复扣费；原提交若未入账请按注册表单价补记（generate 0.56 / max_mode 1.12 credits）`);
  }
} catch (e) {
  const msg = String(e?.message ?? e);
  die(/HTTP 401\b/.test(msg)
    ? `${msg}\n   鉴权被拒：确认 ${providerDef.auth_env} 环境变量或 ${providerDef.auth_file} 文件里的 key 有效且未过期`
    : msg);
}
