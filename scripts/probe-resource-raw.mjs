// probe-resource-raw.mjs —— 拉厂商额度接口原始响应（只读，2026-11-25）
// 用法：容器内 node /app/scripts/probe-resource-raw.mjs
// 输出原始 resourceConfig JSON（不含任何密钥、Token、appId/appKey）。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const cfg = getConfig();
if (!cfg.realAvailable) {
  console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS' }));
  process.exit(1);
}
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const tok = await tokens.get();
  const userId = tok?.userId;
  if (!userId) throw new Error('no userId');
  const path = `/api/2dvh/v1/user/config/resource?userId=${encodeURIComponent(userId)}`;
  const data = await client.get(path);
  console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), request: `GET ${cfg.baseUrl}${path}`, userId, resourceConfig: data?.resourceConfig || data }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ error: String(e?.message || e), code: e?.code || null }));
  process.exit(1);
}
