// ops-fix-20261204.mjs —— 厂商恢复后的一次性修复：登记新额度、续期 zhangsan、分配测试额度
// 用法：容器内 node /app/scripts/ops-fix-20261204.mjs
// 全部走平台自己的 quota / tenancy 函数（写流水、写审计），不直接改表。
// 数字依据：2026-12-04 08:45 UTC 厂商 resource 接口实测（订单 202611241101119362）。
import { getConfig } from '../server/lib/config.mjs';
import { openDb } from '../server/lib/db.mjs';
import { createQuota } from '../server/lib/quota.mjs';
import { createTenancy } from '../server/lib/tenancy.mjs';

const cfg = getConfig();
const db = openDb(cfg.dbFile);
const Q = createQuota({ db });
const T = createTenancy({ db, cfg, quota: Q, log: () => {} });
const actor = { username: 'admin' };
const ZHANGSAN = 't_8c2aaeb16026108c';
const VENDOR = 'env';

const out = {};
// 1. 登记厂商新额度
out.purchaseVideo = Q.purchase(actor, VENDOR, 'video_seconds', 2000, '订单202611241101119362:视频合成30分钟1800秒+图片数字人200秒,厂商接口2026-12-04实测');
out.purchaseTts = Q.purchase(actor, VENDOR, 'tts_chars', 5000, '订单202611241101119362备注TTS 5000字,2026-12-02控制台核实');
out.purchaseApi = Q.purchase(actor, VENDOR, 'api_calls', 1000, '平台内计量,厂商无对应限额,测试量登记');
// 2. zhangsan 续期到 2027-01-31（跟新订单走）；注意只认 expiresDay，不认 expires_at
const renewed = T.updateTenant(actor, ZHANGSAN, { expiresDay: '2027-01-31' }, '127.0.0.1');
out.renewed = { name: renewed.name, expiresDay: renewed.expiresDay, usable: renewed.usable };
// 3. 分配测试额度
const tenant = T.tenantRaw(ZHANGSAN);
out.allocVideo = Q.allocate(actor, tenant, 'video_seconds', 120, '厂商恢复后测试额度');
out.allocTts = Q.allocate(actor, tenant, 'tts_chars', 2000, '厂商恢复后测试额度');
out.allocApi = Q.allocate(actor, tenant, 'api_calls', 100, '厂商恢复后测试额度');
out.vendorPool = Q.vendorPool(VENDOR);
out.tenantQuota = Q.tenantQuota(ZHANGSAN);
console.log(JSON.stringify(out, null, 2));
