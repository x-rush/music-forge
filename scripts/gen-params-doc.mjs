#!/usr/bin/env node
// models.json -> reference/params.md（含 channels 对照）
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const REG = JSON.parse(readFileSync(join(HERE, '..', 'models.json'), 'utf8'));
const S = JSON.parse(readFileSync(join(HERE, '..', 'reference', 'endpoint-schemas.json'), 'utf8'));
const cell = (sp) => [sp.type, sp.enum ? 'enum: ' + sp.enum.map((x) => JSON.stringify(x)).join(' / ') : '', sp.default !== undefined ? '默认 ' + JSON.stringify(sp.default) : '', sp.required ? '**必填**' : ''].filter(Boolean).join('<br>') || '—';
let md = `# 参数总表（\`scripts/gen-params-doc.mjs\` 生成，勿手改）\n\n> 参数名=通道字段名；CLI 用专用旗标（--prompt/--lyrics/--title/--style/--instrumental/--voice/--duration/…）或 \`--advanced-json\`。\n> 权威 schema 在 \`reference/endpoint-schemas.json\`；\`--dry-run\` 可在无 key 情况下预检。\n\n`;
for (const [alias, m] of Object.entries(REG.models)) {
  md += `## ${alias} — ${m.vendor} ${m.model}\n\n**适用**：${m.best_for}\n**默认通道**：${m.pick?.default}\n\n`;
  for (const [ch, cfg] of Object.entries(m.channels)) {
    md += `### ${ch}（优先级 ${cfg.priority}）\n\n`;
    if (cfg.limits) md += `**长度限制**：${Object.entries(cfg.limits).filter(([, v]) => v != null).map(([k, v]) => `${k}=${v}`).join(' · ') || '见文档'}\n\n`;
    if (cfg.price) md += `**价格**：${cfg.price.kind === 'per_song_credits' ? cfg.price.tiers.map((t) => `${Object.entries(t.criteria).map(([k, v]) => k + '=' + v).join('&')} → ${t.credits} credits`).join(' · ') : JSON.stringify(cfg.price)}\n${cfg.price.note ? `（${cfg.price.note}）` : ''}\n\n`;
    for (const [op, oc] of Object.entries(cfg.ops ?? {})) {
      md += `#### ${ch} · ${op} → \`${oc.endpoint}\`${oc.action ? `（action=${oc.action}）` : ''}${oc.note ? `\n> ${oc.note}` : ''}\n\n`;
      if (oc.inputs && Object.keys(oc.inputs).length) md += `**输入槽位**：${Object.entries(oc.inputs).map(([s2, d]) => `\`${s2}\`→\`${d.field}\``).join(' · ')}\n\n`;
      const keys = Object.keys(oc.params ?? {});
      if (!keys.length) { md += `_无额外参数（或全量透传，见 schema）_\n\n`; continue; }
      md += `| 参数 | 规格 |\n|---|---|\n`;
      for (const k of keys) md += `| \`${k}\` | ${cell(oc.params[k])} |\n`;
      md += `\n`;
    }
  }
}
md += `## endpoint-schemas 覆盖\n\n| 端点 | 参数数 | 必填 |\n|---|---|---|\n`;
for (const [k, v] of Object.entries(S)) if (k !== '$comment') md += `| ${k} | ${Object.keys(v.properties ?? {}).length} | ${(v.required ?? []).join(', ') || '—'} |\n`;
writeFileSync(join(HERE, '..', 'reference', 'params.md'), md);
console.log('写出 reference/params.md');
