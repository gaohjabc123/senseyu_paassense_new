// probe-start.mjs —— 启动视频互动直播会话并查播放状态（2026-12-02）
// 用法：容器内 node /app/scripts/probe-start.mjs <sessionId>
// 调 multiChannelStart，8 秒后查 multiPlayback。启动会占用 1 路互动直播并发。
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
  const r = await client.multiChannelStart(sid);
  log({ step: 'channel-start', sessionId: sid, data: r });
} catch (e) {
  log({ step: 'channel-start-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
  process.exit(1);
}
await new Promise((r) => setTimeout(r, 8000));
try {
  const p = await client.multiPlayback(sid);
  log({ step: 'playback-after-start', sessionId: sid, data: p });
} catch (e) {
  log({ step: 'playback-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
}
