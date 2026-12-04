// probe-session.mjs —— 查视频互动直播会话状态与播放信息（只读，2026-12-02）
// 用法：容器内 node /app/scripts/probe-session.mjs <sessionId>
// 查 multiChannelStatus 与 multiPlayback，确认会话状态与拉流地址。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const log = (o) => console.log(JSON.stringify(o));
const sid = process.argv[2] || '';
if (!sid) { log({ error: 'NO_SESSION_ID' }); process.exit(1); }
const cfg = getConfig();
if (!cfg.realAvailable) { log({ error: 'NO_REAL_CREDENTIALS' }); process.exit(1); }
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const s = await client.multiChannelStatus(sid);
  log({ step: 'channel-status', sessionId: sid, data: s });
} catch (e) {
  log({ step: 'channel-status-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
}
try {
  const p = await client.multiPlayback(sid);
  log({ step: 'playback', sessionId: sid, data: p });
} catch (e) {
  log({ step: 'playback-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
}
