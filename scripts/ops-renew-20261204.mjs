// ops-renew-20261204.mjs —— zhangsan 续期到 2027-01-31
// 注意：tenancy 的 validateTenantInput 只认 expiresDay（日期字符串），不认 expires_at。
// 用法：容器内 node /app/scripts/ops-renew-20261204.mjs
import { getConfig } from '../server/lib/config.mjs';
import { openDb } from '../server/lib/db.mjs';
import { createQuota } from '../server/lib/quota.mjs';
import { createTenancy } from '../server/lib/tenancy.mjs';

const cfg = getConfig();
const db = openDb(cfg.dbFile);
const Q = createQuota({ db });
const T = createTenancy({ db, cfg, quota: Q, log: () => {} });
const renewed = T.updateTenant({ username: 'admin' }, 't_8c2aaeb16026108c', { expiresDay: '2027-01-31' }, '127.0.0.1');
console.log(JSON.stringify({ name: renewed.name, status: renewed.status, expiresDay: renewed.expiresDay, usable: renewed.usable }, null, 2));
