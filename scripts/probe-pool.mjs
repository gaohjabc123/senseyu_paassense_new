// probe-pool.mjs —— 只读平台内部额度台账（quota_vendor / quota_tenant）
// 用法：容器内 node /app/scripts/probe-pool.mjs
// 只输出台账数字，不输出密钥、不写库。
import { openDb } from '../server/lib/db.mjs';
import { getConfig } from '../server/lib/config.mjs';

const cfg = getConfig();
const db = openDb(cfg.dbFile);
const vendor = db.prepare('SELECT vendor_id, meter, purchased, allocated FROM quota_vendor ORDER BY vendor_id, meter').all();
const tenant = db.prepare('SELECT tenant_id, meter, allocated, used FROM quota_tenant ORDER BY tenant_id, meter').all();
const tenants = db.prepare('SELECT id, name FROM tenants').all();
const vendors = db.prepare('SELECT id, name FROM vendors').all();
console.log(JSON.stringify({ dbFile: cfg.dbFile, vendors, tenants, quota_vendor: vendor, quota_tenant: tenant }, null, 2));
db.close();
