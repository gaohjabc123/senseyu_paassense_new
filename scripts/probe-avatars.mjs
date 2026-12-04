// probe-avatars.mjs —— 拉公共形象列表（只读，2026-11-26）
// 用法：容器内 node /app/scripts/probe-avatars.mjs
// 输出前 8 个公共形象的 materialName / faceFeatureId / pkgUrl（只含公开信息，不含密钥）。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const cfg = getConfig();
if (!cfg.realAvailable) { console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS' })); process.exit(1); }
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const list = await client.appearanceList();
  const items = (list?.result || list || []).slice(0, 8).map((r) => {
    let ep = {};
    try { ep = JSON.parse(r.extendParam || '{}'); } catch {}
    return { materialName: r.materialName, id: r.id, faceFeatureId: ep.faceFeatureId || null, hasPkgUrl: !!r.pkgUrl, pkgUrlHost: r.pkgUrl ? new URL(r.pkgUrl).hostname : null, gender: ep.gender ?? null, avatarType: ep.avatarType ?? null };
  });
  console.log(JSON.stringify({ total: (list?.result || list || []).length, items }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ error: String(e?.message || e), code: e?.code || null }));
  process.exit(1);
}
