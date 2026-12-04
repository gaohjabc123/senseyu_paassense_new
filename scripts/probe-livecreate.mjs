// probe-livecreate.mjs —— 重试建视频互动直播（补 rtmpUrl）（2026-11-26，真实环境）
// 用法：容器内 node /app/scripts/probe-livecreate.mjs
// 背景：装修任务 7149049 已完成，素材 materialId 4540153（FINISHED）。
// 首次建直播只传了 name + playMaterials，被厂商拒“请求参数为空或格式错误”；
// realcap.mjs 头注写明 channel/create 需 rtmpUrl + playMaterials，故补一个推流地址重试。
// 只输出验证结果 JSON，不输出任何密钥、Token。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';
import { buildMultiChannelCreateBody, assertVendorQuota } from '../server/lib/realcap.mjs';

const log = (o) => console.log(JSON.stringify(o));
const cfg = getConfig();
if (!cfg.realAvailable) { log({ error: 'NO_REAL_CREDENTIALS' }); process.exit(1); }
const vcfg = { ...cfg, allowBillable: true };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});

const MATERIAL_ID = '4540153';
const NAME = '互动直播验证-杜老师-20261126';
const RTMP_URL = 'rtmp://live.example.com/app/verify20261126';

try {
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  log({ step: 'quota-gate', gate: 'PASS', key: 'videoInteractiveLive', needed: 1 });
  const body = buildMultiChannelCreateBody({ name: NAME, materialIds: MATERIAL_ID, rtmpUrl: RTMP_URL });
  log({ step: 'request-body', body });
  const session = await client.createMultiChannel(body);
  log({ step: 'live-create', sessionId: session.sessionId || null, status: session.status ?? null, pullRtmpUrl: session.pullRtmpUrl || null, pullFlvUrl: session.pullFlvUrl || null, pullHlsUrl: session.pullHlsUrl || null, liveAddress: session.liveAddress || null });
  log({ step: 'done', sessionId: session.sessionId || null });
} catch (e) {
  log({ step: 'error', error: String(e?.message || e), code: e?.code || null, httpStatus: e?.httpStatus || null });
  process.exit(1);
}
