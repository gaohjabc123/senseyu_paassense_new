// probe-close.mjs —— 关闭视频互动直播会话并复核（2026-12-02）
// 用法：容器内 node /app/scripts/probe-close.mjs <sessionId>
// 调 multiChannelClose，5 秒后查 multiPlayback 确认已停。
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
  const r = await client.multiChannelClose(sid);
  log({ step: 'channel-close', sessionId: sid, data: r });
} catch (e) {
  log({ step: 'channel-close-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
  process.exit(1);
}
await new Promise((r) => setTimeout(r, 5000));
try {
  const p = await client.multiPlayback(sid);
  log({ step: 'playback-after-close', sessionId: sid, data: p });
} catch (e) {
  log({ step: 'playback-after-close-failed', sessionId: sid, error: String(e?.message || e), code: e?.code || null });
}
