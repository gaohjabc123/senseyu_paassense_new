// verify-fix-20261204.mjs —— 只读核对修复结果：租户到期日、额度池、租户额度、最新流水
import { getConfig } from '../server/lib/config.mjs';
import { openDb } from '../server/lib/db.mjs';

const db = openDb(getConfig().dbFile);
const tenants = db.prepare('SELECT id, name, status, expires_at FROM tenants').all();
const vendor = db.prepare('SELECT * FROM quota_vendor').all();
const tenantQuota = db.prepare('SELECT * FROM quota_tenant').all();
const ledger = db.prepare('SELECT at, kind, meter, amount, tenant_id, note FROM quota_ledger ORDER BY id DESC LIMIT 9').all();
console.log(JSON.stringify({
  tenants: tenants.map((t) => ({ ...t, expires_at_iso: new Date(t.expires_at).toISOString() })),
  vendor,
  tenantQuota,
  ledger: ledger.map((l) => ({ ...l, at_iso: new Date(l.at).toISOString() })),
}, null, 2));
