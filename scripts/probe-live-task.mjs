// probe-live-task.mjs —— 只读：查指定直播会话的 tasks 行（厂商回填的拉流地址）
// 用法：容器内 node /app/scripts/probe-live-task.mjs <sessionId>
import { getConfig } from '../server/lib/config.mjs';
import { openDb } from '../server/lib/db.mjs';

const db = openDb(getConfig().dbFile);
const id = process.argv[2] || 'vil_fcc9581f-49b3-4037-bf0a-80ec2aa910e1';
const row = db.prepare('SELECT id, capability, status, created_at, updated_at, result FROM tasks WHERE id = ?').get(id);
if (!row) { console.log(JSON.stringify({ found: false, id })); process.exit(0); }
let result = {};
try { result = JSON.parse(row.result || '{}'); } catch { /* ignore */ }
console.log(JSON.stringify({ id: row.id, capability: row.capability, status: row.status, result }, null, 2));
