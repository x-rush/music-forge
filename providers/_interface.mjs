#!/usr/bin/env node
/**
 * Provider 契约 v2（music-forge）
 *
 * 通道实现只管协议；端点/参数/价格/输入映射在 models.json 的 channels.<ch>.ops。<op>。
 *
 *   generate({ model, endpoint, params, apiKey, onLog, timeoutMs }) → { task_id, tracks:[{title,audio_url,duration_s?}], cost_credits? }
 *   resume({ task_id, apiKey, onLog, timeoutMs })                   → 同上
 *   authHint()
 *
 * 错误约定：throw Error；401/403 为鉴权/额度问题（文案需透传响应体）。
 * 新增通道：实现 generate/resume，在 models.json providers 登记 kind/auth_env/auth_file/priority。
 */
export const PROVIDER_CONTRACT_VERSION = 2;
