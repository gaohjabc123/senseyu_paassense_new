// probe-livecreate7.mjs —— 建视频互动直播：按厂商 2026-12-02 给的 JSON 再试（2026-12-02，真实环境）
// 背景：厂商反馈 rtmpUrl 是客户自备的接流地址，并给了示例 JSON：
//   {"rtmpUrl": "rtmp://192.168.85.230:1935/live/wangrui3",
//    "playMaterials": [{"sourceType": "MULTI_VIDEO_DECORATION", "materialId": "3101353"}]}
// 关键新信息：sourceType 是字符串枚举 "MULTI_VIDEO_DECORATION"（之前试过数字 0-5、'video'、'VIDEO'、'1'，均未试过该值）。
// 本次试：我们自己的素材 4540153 + sourceType "MULTI_VIDEO_DECORATION"，rtmpUrl 用我们自建的接流地址
//   rtmp://101.35.9.219:1935/stream/verify20261126（容器 rtmp-ingest；注意 1935 端口尚未在腾讯云安全组放行，
//   建直播时厂商不校验接流地址连通性，此处只验证请求体是否通过）。
// 厂商示例里的 materialId 3101353 与 rtmpUrl 192.168.85.230 均未在本探针中使用（3101353 归属不明，
// 192.168.85.230 是内网地址）；若本次仍报"资源不存在"，再问厂商 3101353 是谁的素材。
// 成功即停。只输出结果 JSON，不输出任何密钥、Token。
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
const RTMP_URL = 'rtmp://101.35.9.219:1935/stream/verify20261126';
const SOURCE_TYPE = 'MULTI_VIDEO_DECORATION';

const variants = [
  { label: 'P-str-id-decoration', body: { name: NAME, playMaterials: [{ materialId: '4540153', sourceType: SOURCE_TYPE }], rtmpUrl: RTMP_URL } },
  { label: 'Q-num-id-decoration', body: { name: NAME, playMaterials: [{ materialId: 4540153, sourceType: SOURCE_TYPE }], rtmpUrl: RTMP_URL } },
];

try {
  const raw = await client.decorationTaskStatus(7149049);
  const st = raw?.status ?? raw?.data?.status ?? raw?.taskStatus ?? null;
  log({ step: 'decoration-recheck', taskId: 7149049, status: st });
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
