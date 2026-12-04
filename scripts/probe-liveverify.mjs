// probe-liveverify.mjs —— 视频互动直播完整集成验证（2026-11-26，真实环境）
// 用法：容器内 node /app/scripts/probe-liveverify.mjs
// 步骤：① 用平台自带 buildDecorationTaskBody 建装修任务（公共形象 杜老师 + 配置 TTS 晓悦 + 短文案约 9 秒）
//       ② 轮询装修任务状态到 FINISHED，取 materialIds
//       ③ 额度预检 videoInteractiveLive（建直播门禁）
//       ④ 用 buildMultiChannelCreateBody + createMultiChannel 建直播，取 sessionId 与拉流地址
// 只输出验证结果 JSON，不输出任何密钥、Token。装修任务约 9 秒图片数字人额度。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';
import { buildDecorationTaskBody, buildMultiChannelCreateBody, assertVendorQuota } from '../server/lib/realcap.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (o) => console.log(JSON.stringify(o));

const cfg = getConfig();
if (!cfg.realAvailable) { log({ error: 'NO_REAL_CREDENTIALS' }); process.exit(1); }
const vcfg = { ...cfg, allowBillable: true };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});

const ROLE_URL = 'https://dwg-aigc-paas.oss-cn-hangzhou.aliyuncs.com/CCTEST/%E5%8A%A8%E9%9D%99%E6%B5%8B%E8%AF%95/nan/result-nan-3_10.zip';
const SCRIPT = '欢迎来到互动直播间，今天给大家介绍一款新品智能手表，支持全天心率监测。';
const NAME = '互动直播验证-杜老师-20261126';

try {
  const faceFeatureId = cfg.liveFaceFeatureId || '';
  const qid = vcfg.ttsQid || cfg.ttsQid || '';
  if (!faceFeatureId) { log({ step: 'config', error: 'LIVE_FACE_FEATURE_ID_NOT_SET' }); process.exit(1); }
  if (!qid) { log({ step: 'config', error: 'TTS_QID_NOT_SET' }); process.exit(1); }
  log({ step: 'config', faceFeatureId, avatarName: '杜老师-交互数字人', avatarId: 3662484, roleUrlHost: new URL(ROLE_URL).hostname, scriptChars: SCRIPT.length, qidConfigured: true });

  // ① 建装修任务
  const body = buildDecorationTaskBody({ name: NAME, script: SCRIPT, qid, roleUrl: ROLE_URL }, { faceFeatureId });
  const taskId = await client.createDecorationTask(body);
  log({ step: 'decoration-create', decorationTaskId: taskId });

  // ② 轮询到 FINISHED（最长 20 分钟，每 30 秒一次）
  let status = null; let lastRaw = null; const started = Date.now();
  for (let i = 0; i < 40; i += 1) {
    const raw = await client.decorationTaskStatus(taskId);
    lastRaw = raw;
    const st = raw?.status ?? raw?.data?.status ?? raw?.taskStatus ?? null;
    const sub = raw?.subTasks || raw?.data?.subTasks || raw?.materials || raw?.data?.materials || null;
    log({ step: 'decoration-poll', attempt: i + 1, elapsedSec: Math.round((Date.now() - started) / 1000), status: st, subCount: Array.isArray(sub) ? sub.length : null });
    status = raw;
    if (st === 5 || st === 'FINISHED' || String(st).toUpperCase() === 'FINISHED') break;
    if (st === 9 || st === 3 || st === 'FAILED' || st === 'CANCELLED') break;
    await sleep(30000);
  }
  log({ step: 'decoration-raw', raw: lastRaw });

  // 从原始响应里找 materialId
  const found = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'materialId' || k === 'material_id') && (typeof v === 'string' || typeof v === 'number') && String(v).trim()) found.add(String(v));
      if (typeof v === 'object') walk(v);
    }
  };
  walk(lastRaw);
  const materialIds = [...found];
  log({ step: 'decoration-materials', materialIds, count: materialIds.length });
  if (!materialIds.length) { log({ step: 'decoration-materials', error: 'NO_MATERIAL_IDS' }); process.exit(1); }

  // ③ 额度预检（建直播门禁）
  await assertVendorQuota(client, 'videoInteractiveLive', 1, '视频互动直播');
  log({ step: 'quota-gate', gate: 'PASS', key: 'videoInteractiveLive', needed: 1 });

  // ④ 建直播
  const liveBody = buildMultiChannelCreateBody({ name: NAME, materialIds: materialIds.join(',') });
  const session = await client.createMultiChannel(liveBody);
  log({ step: 'live-create', sessionId: session.sessionId || null, status: session.status ?? null, pullRtmpUrl: session.pullRtmpUrl || null, pullFlvUrl: session.pullFlvUrl || null, pullHlsUrl: session.pullHlsUrl || null, liveAddress: session.liveAddress || null });
  log({ step: 'done', decorationTaskId: taskId, materialIds, sessionId: session.sessionId || null });
} catch (e) {
  log({ step: 'error', error: String(e?.message || e), code: e?.code || null, httpStatus: e?.httpStatus || null });
  process.exit(1);
}
