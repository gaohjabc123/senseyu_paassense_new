// probe-task.mjs —— 只读任务状态探针（2026-11-25）
// 用法：容器内 node /app/scripts/probe-task.mjs <taskId>
// 只输出任务状态 JSON，不输出任何密钥、Token、appId/appKey。
import { getConfig } from '../server/lib/config.mjs';
import { TokenManager } from '../server/lib/token.mjs';
import { createRuyingClient } from '../server/lib/ruying.mjs';

const taskId = process.argv[2];
if (!taskId) {
  console.log(JSON.stringify({ error: 'NO_TASK_ID', hint: '用法：node probe-task.mjs <taskId>' }));
  process.exit(1);
}
const cfg = getConfig();
if (!cfg.realAvailable) {
  console.log(JSON.stringify({ error: 'NO_REAL_CREDENTIALS', hint: '容器 .env 未配 RUYING_APP_ID / RUYING_APP_KEY' }));
  process.exit(1);
}
const vcfg = { ...cfg, allowBillable: false };
const tokens = new TokenManager(vcfg, { log: () => {} });
const client = createRuyingClient(vcfg, tokens, {});
try {
  const info = await client.taskInfo(taskId);
  console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), task: info }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ error: String(e?.message || e), code: e?.code || null }));
  process.exit(1);
}
