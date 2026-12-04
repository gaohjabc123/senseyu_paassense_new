// probe-livecreate5.mjs —— 建视频互动直播：素材 ID 形态再试（2026-11-26）
// 用法：容器内 node /app/scripts/probe-livecreate5.mjs
// 背景：补 sourceType 后厂商改报“资源不存在！4540153”，说明 sourceType 已过、
// 但按该 ID 查不到素材。可能原因：① ID 应为数字非字符串；② 应填装修任务父 ID 7149049；
// ③ 素材未预热/未发布。逐项试。成功即停。只输出结果 JSON，不输出任何密钥、Token。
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

const variants = [
  { label: 'H-num-id-st1', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: 1 }], rtmpUrl: RTMP_URL } },
  { label: 'I-task-id-st1', body: { name: NAME, playMaterials: [{ materialId: '7149049', sourceType: 1 }], rtmpUrl: RTMP_URL } },
  { label: 'J-task-id-num-st1', body: { name: NAME, playMaterials: [{ materialId: 7149049, sourceType: 1 }], rtmpUrl: RTMP_URL } },
  { label: 'K-num-id-st1-no-rtmp', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: 1 }] } },
];

try {
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  log({ step: 'quota-gate', gate: 'PASS' });
  for (const v of variants) {
    try {
      log({ step: 'try', variant: v.label, body: v.body });
      const session = await client.createMultiChannel(v.body);
      log({ step: 'live-create', variant: v.label, sessionId: session.sessionId || null, status: session.status ?? null, pullRtmpUrl: session.pullRtmpUrl || null, pullFlvUrl: session.pullFlvUrl || null, pullHlsUrl: session.pullHlsUrl || null, liveAddress: session.liveAddress || null });
      log({ step: 'done', variant: v.label, sessionId: session.sessionId || null });
      process.exit(0);
    } catch (e) {
      log({ step: 'try-failed', variant: v.label, error: String(e?.message || e), code: e?.code || null });
    }
  }
  log({ step: 'all-failed' });
  process.exit(1);
} catch (e) {
  log({ step: 'error', error: String(e?.message || e), code: e?.code || null });
  process.exit(1);
}
