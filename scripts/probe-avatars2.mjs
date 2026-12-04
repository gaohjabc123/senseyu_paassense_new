// probe-avatars2.mjs —— 拉厂商公共形象列表（规整后字段）与发音人列表（只读，2026-11-26）
// 用法：容器内 node /app/scripts/probe-avatars2.mjs
// appearanceList() 已规整：{id, name, faceFeatureId, pkgUrl, avatarType, gender}。
// 只输出公开信息，不输出任何密钥、Token。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const cfg = getConfig();
if (!cfg.realAvailable) { console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS' })); process.exit(1); }
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const avatars = await client.appearanceList();
  const voices = await client.voiceList();
  const usable = avatars.filter((a) => a.faceFeatureId && a.pkgUrl);
  console.log(JSON.stringify({
    fetchedAt: new Date().toISOString(),
    avatarTotal: avatars.length,
    usableCount: usable.length,
    avatars: avatars.map((a) => ({ id: a.id, name: a.name, faceFeatureId: a.faceFeatureId || null, pkgUrl: a.pkgUrl || null, avatarType: a.avatarType, gender: a.gender })),
    voiceCount: voices.length,
    voices: voices.map((v) => ({ id: v.id, name: v.materialName || v.voiceName || '', qid: v.qid || '' })),
    configuredTtsQid: vcfg.ttsQid || cfg.ttsQid || '',
    configuredLiveFaceFeatureId: cfg.liveFaceFeatureId || '',
  }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ error: String(e?.message || e), code: e?.code || null }));
  process.exit(1);
}
