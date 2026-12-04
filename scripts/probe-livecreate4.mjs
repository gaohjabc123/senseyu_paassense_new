// probe-livecreate4.mjs —— 建视频互动直播：补 sourceType（2026-11-26）
// 用法：容器内 node /app/scripts/probe-livecreate4.mjs
// 背景：playMaterials 改对象数组后厂商改报“sourceType不能为空”，说明每项须带 sourceType。
// 本次逐项试 sourceType 的可能取值。成功即停。只输出结果 JSON，不输出任何密钥、Token。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';
import { assertVendorQuota } from '../server/lib/realcap.mjs';

const log = (o) => console.log(JSON.stringify(o));
const cfg = getConfig();
if (!cfg.realAvailable) { log({ error: 'NO_REAL_CREDENTIALS' }); process.exit(1); }
const vcfg = { ...cfg, allowBillable: true };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});

const NAME = '互动直播验证-杜老师-20261126';
const RTMP_URL = 'rtmp://live.example.com/app/verify20261126';

const sourceTypes = [1, 0, 2, 3, 'video', 'VIDEO', '1'];

try {
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  log({ step: 'quota-gate', gate: 'PASS' });
  for (const st of sourceTypes) {
    const body = { name: NAME, playMaterials: [{ materialId: '4540153', sourceType: st }], rtmpUrl: RTMP_URL };
    try {
      log({ step: 'try', sourceType: st, body });
      const session = await client.createMultiChannel(body);
      log({ step: 'live-create', sourceType: st, sessionId: session.sessionId || null, status: session.status ?? null, pullRtmpUrl: session.pullRtmpUrl || null, pullFlvUrl: session.pullFlvUrl || null, pullHlsUrl: session.pullHlsUrl || null, liveAddress: session.liveAddress || null });
      log({ step: 'done', sourceType: st, sessionId: session.sessionId || null });
      process.exit(0);
    } catch (e) {
      log({ step: 'try-failed', sourceType: st, error: String(e?.message || e), code: e?.code || null });
    }
  }
  log({ step: 'all-failed' });
  process.exit(1);
} catch (e) {
  log({ step: 'error', error: String(e?.message || e), code: e?.code || null });
  process.exit(1);
}
