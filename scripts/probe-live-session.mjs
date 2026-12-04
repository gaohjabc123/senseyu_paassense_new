// probe-live-session.mjs —— 只读：查最近一条视频互动直播会话记录（厂商回填的拉流地址与状态）
// 用法：容器内 node /app/scripts/probe-live-session.mjs
import { getConfig } from '../server/lib/config.mjs';
import { openDb } from '../server/lib/db.mjs';

const db = openDb(getConfig().dbFile);
const rows = db.prepare("SELECT id, capability, status, result FROM tasks WHERE capability = 'live-multi' ORDER BY updated_at DESC LIMIT 3").all();
console.log(JSON.stringify(rows.map((r) => {
  let result = {};
  try { result = JSON.parse(r.result || '{}'); } catch { /* ignore */ }
  return { id: r.id, capability: r.capability, status: r.status, pullRtmpUrl: result.pullRtmpUrl || '', pullFlvUrl: result.pullFlvUrl || '', pullHlsUrl: result.pullHlsUrl || '', liveAddress: result.liveAddress || '', startedAt: result.startedAt || null, endedAt: result.endedAt || null, durationSec: result.durationSec ?? null, endReason: result.endReason || '' };
}), null, 2));
