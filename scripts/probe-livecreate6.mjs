// probe-livecreate6.mjs —— 建视频互动直播：sourceType 再试 4/5 与复查装修任务（2026-11-26）
// 用法：容器内 node /app/scripts/probe-livecreate6.mjs
// 背景：已确认 rtmpUrl 必填、playMaterials 须为对象且带 sourceType；
// 但素材 4540153（字串/数字）与任务 7149049 均报“资源不存在”。
// 本次复查装修任务原始状态，并试 sourceType 4/5。成功即停。
// 只输出结果 JSON，不输出任何密钥、Token。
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

try {
  const raw = await client.decorationTaskStatus(7149049);
  log({ step: 'decoration-recheck', raw });
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  log({ step: 'quota-gate', gate: 'PASS' });
  const variants = [
    { label: 'L-num-st4', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: 4 }], rtmpUrl: RTMP_URL } },
    { label: 'M-num-st5', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: 5 }], rtmpUrl: RTMP_URL } },
    { label: 'N-str-st4', body: { name: NAME, playMaterials: [{ materialId: '4540153', sourceType: 4 }], rtmpUrl: RTMP_URL } },
    { label: 'O-num-st2', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: 2 }], rtmpUrl: RTMP_URL } },
  ];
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
