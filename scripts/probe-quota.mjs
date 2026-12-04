// probe-quota.mjs —— 只读厂商实时额度探针（2026-11-24）
// 用法：容器内 node /app/scripts/probe-quota.mjs
// 只输出额度条目 JSON，不输出任何密钥、Token、appId/appKey。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const cfg = getConfig();
if (!cfg.realAvailable) {
  console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS', hint: '容器 .env 未配 RUYING_APP_ID / RUYING_APP_KEY' }));
  process.exit(1);
}
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const items = await client.resource();
  console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), items }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ error: String(e?.message || e), code: e?.code || null }));
  process.exit(1);
}
