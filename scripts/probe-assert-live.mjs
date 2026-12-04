// probe-assert-live.mjs —— 走服务端同款路径：client.resource() + assertVendorQuota('videoInteractiveLive')
// 用法：容器内 node /app/scripts/probe-assert-live.mjs
// 只读：不创建任何直播间。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';
import { assertVendorQuota } from '../server/lib/realcap.mjs';

const cfg = getConfig();
const vcfg = { ...cfg, allowBillable: true };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
const items = await client.resource();
const item = items.find((x) => x.key === 'videoInteractiveLive');
console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), videoInteractiveLive: item }, null, 2));
try {
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  console.log(JSON.stringify({ gate: 'PASS' }));
} catch (e) {
  console.log(JSON.stringify({ gate: 'BLOCKED', message: e?.message || String(e), code: e?.code || null }));
}
