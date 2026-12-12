#!/usr/bin/env node
/** 离线校验（music-forge）：registry v2 ↔ endpoint-schemas、vendored core、全模型×操作 dry-run、文档卫生 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const REG = JSON.parse(readFileSync(join(ROOT, 'models.json'), 'utf8'));
const SCHEMAS = JSON.parse(readFileSync(join(ROOT, 'reference', 'endpoint-schemas.json'), 'utf8'));
const V = process.argv.includes('-v');
let fails = 0, checks = 0;
const bad = (m) => { fails++; console.error('✗ ' + m); };
const good = (m) => { checks++; if (V) console.log('✓ ' + m); };

// 1) vendored core 哈希
const CORE = join(ROOT, 'lib', 'forge-core.mjs'), LOCK = join(ROOT, 'lib', 'forge-core.sha256');
if (!existsSync(CORE) || !existsSync(LOCK)) bad('缺少 lib/forge-core.mjs 或 sha256 锁（运行 scripts/sync-core.mjs）');
else {
  const sha = createHash('sha256').update(readFileSync(CORE)).digest('hex');
  if (sha !== readFileSync(LOCK, 'utf8').trim()) bad('lib/forge-core.mjs 与 sha256 锁不一致——运行 scripts/sync-core.mjs');
  else good('vendored forge-core sha256 一致');
}

// 2) registry v2 结构 + 与 schema 一致
if (REG.schema_version !== 2) bad(`models.json 应为 schema_version 2（当前 ${REG.schema_version}）`);
for (const [alias, m] of Object.entries(REG.models)) {
  if (!m.channels || !m.pick?.default) { bad(`${alias}: 缺少 channels/pick`); continue; }
  if (!m.channels[m.pick.default]) bad(`${alias}: pick.default=${m.pick.default} 不在 channels`);
  for (const [ch, cfg] of Object.entries(m.channels)) {
    if (!REG.providers[ch]) bad(`${alias}/${ch}: 未在 providers 注册`);
    if (!cfg.ops || !Object.keys(cfg.ops).length) bad(`${alias}/${ch}: 缺少 ops`);
    for (const [op, oc] of Object.entries(cfg.ops ?? {})) {
      if (!oc.endpoint) bad(`${alias}/${ch}/${op}: 缺少 endpoint`);
      // params 的每个键若能在 schema 中查到，必须是 schema 里的键
      // api 透传操作覆盖多个端点（schema 逐个在 endpoint-schemas 里），不做单点校验
      if (oc.passthrough) { good(`${alias}/${ch}/${op} passthrough`); continue; }
      const entryKey = ch === 'acedata' ? (oc.endpoint === 'suno/audios' ? 'suno-audios' : `${oc.endpoint.replace('suno/', 'suno-')}`) : 'useapi-mureka-create';
      const entry = SCHEMAS[entryKey];
      if (!entry) { bad(`${alias}/${ch}/${op}: schema 存档缺 ${entryKey}`); continue; }
      for (const k of Object.keys(oc.params ?? {})) {
        if (!(k in (entry.properties ?? {}))) bad(`${alias}/${ch}/${op}: 参数 ${k} 不在 ${entryKey}`);
      }
      good(`${alias}/${ch}/${op}`);
    }
    if (cfg.price && !/credits|usd|free/.test(JSON.stringify(cfg.price))) bad(`${alias}/${ch}: price 结构可疑`);
  }
}

// 3) dry-run 矩阵（无 key）
for (const [alias, m] of Object.entries(REG.models)) {
  for (const ch of Object.keys(m.channels)) {
    const args = ['scripts/gen-music.mjs', '--model', alias, '--provider', ch, '--prompt', 'verify prompt', '--dry-run'];
    const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
    if (r.status !== 0) bad(`${alias}/${ch} dry-run t2i: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 2).join(' | ')}`);
    else good(`${alias}/${ch} dry-run`);
    const args2 = ['scripts/gen-music.mjs', '--model', alias, '--provider', ch, '--lyrics', 'verify lyric', '--style', 'pop', '--dry-run'];
    const r2 = spawnSync(process.execPath, args2, { cwd: ROOT, encoding: 'utf8' });
    if (r2.status !== 0) bad(`${alias}/${ch} dry-run custom: ${(r2.stderr || r2.stdout).trim().split('\n').slice(0, 2).join(' | ')}`);
    else good(`${alias}/${ch} dry-run custom`);
  }
}

// 3b) 预算汇总：响应不带实扣(cost_credits=null)时，必须回退到 est_credits（否则月预算门失效）
import { mkdtempSync, writeFileSync as wf, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
const tmp = mkdtempSync(join(tmpdir(), 'music-forge-verify-'));
try {
  const log = join(tmp, 'gen-log.jsonl');
  wf(log, JSON.stringify({ ts: new Date().toISOString(), skill: 'music-forge', provider: 'acedata', model: 'suno-v6', tracks: 2, cost_credits: null, est_credits: 0.56, est_usd: null }) + '\n');
  const r = spawnSync(process.execPath, ['scripts/budget.mjs', '--check'], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, FORGE_LOG: log } });
  const out = (r.stdout || '') + (r.stderr || '');
  if (!/0\.56/.test(out)) bad(`budget --check 未把 est_credits 计入（输出：${out.trim().slice(0, 120)}）`);
  else good('budget 回退 est_credits');
} finally { rmSync(tmp, { recursive: true, force: true }); }

// 3c) --check 体检（离线可测：无必选渠道密钥应退出 2）
const NOKEY_ENV = { PATH: process.env.PATH, HOME: '/nonexistent-home-for-verify' };
const doctor = spawnSync(process.execPath, ['scripts/gen-music.mjs', '--check'], { cwd: ROOT, encoding: 'utf8', env: NOKEY_ENV });
if (doctor.status !== 2) bad(`--check 无密钥时应退出 2（实际 ${doctor.status}）`);
else good('--check 无密钥退出 2');
if (!/未找到密钥/.test(doctor.stdout + doctor.stderr)) bad('--check 未报缺密钥');
if (/useapi:\s*密钥无效/.test(doctor.stdout)) bad('--check 把可选渠道 useapi 当成失败');
good('--check 区分必选/可选渠道');

// 4) 文档卫生：不得出现 .js 脚本引用、旧 availability 说明
const docs = ['SKILL.md', 'README.md'].map((f) => join(ROOT, f)).filter((f) => existsSync(f));
const text = docs.map((f) => readFileSync(f, 'utf8')).join('\n');
// 用词边界匹配：避免把 "budget.json" 误判成过期的 "budget.js"
for (const s of ['gen-music.js', 'actions.js', 'stems.js', 'timing.js', 'budget.js']) {
  const re = new RegExp('(?<![\\w.])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w])');
  if (re.test(text)) bad(`文档含过期脚本名 ${s}`); else good(`文档无过期脚本名 ${s}`);
}
if (/availability/.test(text)) bad('文档仍引用 v1 的 availability 结构');
good('文档卫生');

console.log(`\n${fails ? '❌' : '✅'} verify: ${checks} 项通过, ${fails} 项失败`);
process.exit(fails ? 2 : 0);
