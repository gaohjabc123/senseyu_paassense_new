// probe-gate.mjs —— 验证 live-multi 建直播的额度预检是否放行（只读，2026-11-25）
// 用法：容器内 node /app/scripts/probe-gate.mjs
// 直接调 server 的 assertVendorQuota，与线上建直播同一入口。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';
import { assertVendorQuota } from '../server/lib/realcap.mjs';

const cfg = getConfig();
if (!cfg.realAvailable) { console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS' })); process.exit(1); }
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  console.log(JSON.stringify({ gate: 'PASS', key: 'videoInteractiveLive', needed: 1, note: '建直播额度预检通过，不再报 VENDOR_NOT_OPENED' }));
} catch (e) {
  console.log(JSON.stringify({ gate: 'BLOCKED', key: 'videoInteractiveLive', code: e?.code || null, message: e?.message || String(e) }));
  process.exit(1);
}
