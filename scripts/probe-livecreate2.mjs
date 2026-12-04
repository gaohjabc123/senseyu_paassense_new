// probe-livecreate2.mjs —— 建视频互动直播：逐项试参（2026-11-26，真实环境）
// 用法：容器内 node /app/scripts/probe-livecreate2.mjs
// 背景：装修任务 7149049 已完成，素材 materialId 4540153（数字，FINISHED）。
// 前两次建直播被拒“请求参数为空或格式错误”：
//   ① {name, playMaterials:["4540153"]}；② 再加 rtmpUrl。均被拒。
// 本次绕开 buildMultiChannelCreateBody（它把 ID 转成字符串），直接传数字 ID 再试；
// 若仍被拒，再补 param（装修脚本 JSON）。
// 每步只输出结果 JSON，不输出任何密钥、Token。成功即停。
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
const SCRIPT_JSON = JSON.stringify([{
  version: '0.0.1',
  resolution: [1080, 1920],
  bit_rate: 5,
  sceneList: [{
    digital_role: { face_feature_id: '1999574e933740a980f31cb4f9324e87_s1_0', url: 'https://dwg-aigc-paas.oss-cn-hangzhou.aliyuncs.com/CCTEST/%E5%8A%A8%E9%9D%99%E6%B5%8B%E8%AF%95/nan/result-nan-3_10.zip', position: { x: 0, y: 0 }, scale: 1 },
    tts_config: { qid: 'zAX9O_:AEA_Z10Mqp9GYwDGVNLK_MTMirCg', language: 'zh-CN', pitch_offset: 0, speed_ratio: 1, volume: 100 },
    tts_query: { content: '欢迎来到互动直播间，今天给大家介绍一款新品智能手表，支持全天心率监测。', ssml: false },
    backgrounds: [], foregrounds: [],
    effects: { version: '1.0', beautify: { whitenStrength: 0.3, reddenStrength: 0.36, smoothStrength: 0.74 } },
  }],
}]);

const variants = [
  { label: 'A-numeric-ids', body: { name: NAME, playMaterials: [4540153], rtmpUrl: RTMP_URL } },
  { label: 'B-string-ids-plus-param', body: { name: NAME, playMaterials: ['4540153'], rtmpUrl: RTMP_URL, param: SCRIPT_JSON } },
  { label: 'C-numeric-ids-plus-param', body: { name: NAME, playMaterials: [4540153], rtmpUrl: RTMP_URL, param: SCRIPT_JSON } },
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
