import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import env from '@next/env';
import { MongoClient } from 'mongodb';
env.loadEnvConfig(process.cwd());
const base = process.env.W2W_TEST_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Local test server required');
const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
const run = randomUUID(); const password = randomUUID() + 'Aa1!'; const accounts = [], products = [], posts = [];
const uploads = [];
let checks = 0;
function check(actual, expected, label) { assert.deepEqual(actual, expected, label); checks++; }
async function api(route, cookie, body, extra = {}) {
  if (body && ['/api/create-product', '/api/create-post'].includes(route) && body.images === undefined) body = { ...body, images: [{ fileName: 'fixture.png', fileData: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF1EAAAAASUVORK5CYII=' }] };
  const res = await fetch(base + route, { method: body === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', 'X-Real-IP': run, ...(cookie ? { Cookie: cookie } : {}), ...extra }, ...(body === undefined ? {} : { body: JSON.stringify(body) }), redirect: 'manual' });
  const data = await res.json();
  if (data.product?.photo) uploads.push(data.product.photo);
  if (data.post?.image_url) uploads.push(...data.post.image_url);
  return { status: res.status, data, cookie: res.headers.get('set-cookie')?.split(';')[0] };
}
const points = async id => (await db.collection('profiles').findOne({ _id: id })).points;
try {
  for (const role of ['member', 'admin', 'demo']) {
    const email = `w2w-admin-test-${role}-${run}@example.invalid`;
    const res = await api('/api/auth/signup', null, { email, password, fullName: `Admin test ${role}` });
    check(res.status, 200, 'Disposable signup'); accounts.push({ id: res.data.user.id, cookie: res.cookie, email });
  }
  const [member, admin, demo] = accounts;
  await db.collection('users').updateOne({ _id: admin.id }, { $set: { role: 'admin' } });
  await db.collection('users').updateOne({ _id: demo.id }, { $set: { is_demo: true } });
  await db.collection('profiles').updateOne({ _id: demo.id }, { $set: { is_demo: true } });
  check((await api('/api/admin')).status, 401, 'Anonymous admin request denied');
  check((await api('/api/admin', member.cookie)).status, 403, 'Member admin request denied');
  check((await api('/api/admin', admin.cookie)).status, 200, 'Admin overview allowed');
  const users = await api('/api/admin?resource=users&paged=1&limit=2', admin.cookie);
  check(users.data.items.length, 2, 'Admin server pagination');
  check(users.data.hasMore, true, 'Admin has more');
  check(users.data.items.some(item => item.password_hash || item.session_version), false, 'Admin never exposes auth secrets');
  check((await api('/api/create-post', member.cookie, { description: 'Photo required', images: [] })).status, 400, 'Posts require a photo');
  check((await api('/api/create-product', member.cookie, { title: 'Photo required', description: 'Photo required', price: 5, stock: 1, images: [] })).status, 400, 'Listings require a photo');
  check((await api('/api/admin?resource=password_resets', admin.cookie)).status, 400, 'Unknown admin collection rejected');
  for (let i = 0; i < 3; i++) {
    const result = await api('/api/create-product', admin.cookie, { title: `${run} product ${i}`, description: 'စမ်းသပ်ပစ္စည်း', price: 5, stock: 10, tags: ['Paper'] });
    products.push(result.data.product.id);
    const post = await api('/api/create-post', member.cookie, { description: `${run} စမ်းသပ်ပို့စ် ${i}`, tags: ['paper'] }); posts.push(post.data.post.id);
  }
  const pages = await Promise.all([0, 2].map(offset => api(`/api/get-product?paged=1&limit=2&offset=${offset}&q=${run}`, member.cookie)));
  check(pages[0].data.items.length, 2, 'First product page');
  check(pages[0].data.hasMore, true, 'First product page has more');
  check(pages[1].data.items.length, 1, 'Second product page');
  check(new Set(pages.flatMap(p => p.data.items.map(item => item.id))).size, 3, 'No repeated product page records');
  check(pages[1].data.hasMore, false, 'Scrolling stops at end');
  check((await api('/api/get-product?paged=1&offset=-1', member.cookie)).status, 400, 'Negative offsets rejected');
  check((await api(`/api/get-post?paged=1&owner=${member.id}&limit=2`, member.cookie)).data.items.length, 2, 'Owner filter runs before post pagination');
  const moderation = { action: 'moderate', resource: 'products', id: products[0], hidden: true, reason: 'Test moderation reason' };
  check((await api('/api/admin', member.cookie, moderation)).status, 403, 'Member cannot moderate');
  check((await api('/api/admin', admin.cookie, moderation)).status, 200, 'Admin can hide product');
  check((await api(`/api/get-product?q=${run}`, member.cookie)).data.length, 2, 'Hidden product excluded');
  check((await api('/api/place-order', member.cookie, { productId: products[0], quantity: 1 })).status, 404, 'Hidden product cannot be purchased');
  check((await api('/api/admin', admin.cookie, { ...moderation, hidden: false })).status, 200, 'Admin can restore product');
  check((await api('/api/admin', admin.cookie, { ...moderation, resource: 'posts', id: posts[0] })).status, 200, 'Admin can hide post');
  // Next.js may stream notFound() after the response headers have been sent.
  const hiddenPage = await fetch(`${base}/post/${posts[0]}`, { headers: { Cookie: member.cookie } });
  check((await hiddenPage.text()).includes(run), false, 'Hidden post body and metadata are not exposed');
  const visiblePage = await fetch(`${base}/post/${posts[1]}`, { headers: { Cookie: member.cookie } });
  check((await visiblePage.text()).includes(run), true, 'Visible post control renders content');
  const key = randomUUID(); const adjustment = { action: 'adjust-points', id: member.id, amount: 20, reason: 'Verified test adjustment' };
  const retries = await Promise.all(Array.from({ length: 4 }, () => api('/api/admin', admin.cookie, adjustment, { 'Idempotency-Key': key })));
  check(retries.every(item => item.status === 200), true, 'Concurrent adjustment retry succeeds');
  check(await points(member.id), 120, 'Adjustment applied exactly once');
  check((await api('/api/admin', admin.cookie, { ...adjustment, amount: 21 }, { 'Idempotency-Key': key })).status, 409, 'Reused adjustment key cannot change amount');
  check((await api('/api/admin', admin.cookie, { ...adjustment, amount: -1000 }, { 'Idempotency-Key': randomUUID() })).status, 400, 'Admin cannot overdraw member');
  check((await api('/api/admin', admin.cookie, { ...adjustment, amount: 1.2 }, { 'Idempotency-Key': randomUUID() })).status, 400, 'Fractional adjustment rejected');
  check((await api('/api/admin?resource=audit&q=Verified', admin.cookie)).data.items.some(item => item.target_id === member.id), true, 'Point adjustments audited');
  const demoProduct = await api('/api/create-product', demo.cookie, { title: `${run} demo`, description: 'နမူနာ', price: 5, stock: 5 }); products.push(demoProduct.data.product.id);
  check(demoProduct.data.product.is_demo, true, 'Demo-created listing stays demo');
  const previewOrder = await api('/api/place-order', member.cookie, { productId: demoProduct.data.product.id, quantity: 1 });
  check(previewOrder.status, 201, 'Buy button can purchase a seeded listing');
  check((await api('/api/order-confirm/' + previewOrder.data.orderId, admin.cookie, { action: 'canceled' })).status, 200, 'Seeded listing checkout refunds correctly');
  check((await api('/api/place-order', demo.cookie, { productId: products[0], quantity: 1 })).status, 403, 'Demo buyer cannot buy real product');
  const manifest = JSON.parse(await readFile('.next/server/server-reference-manifest.json', 'utf8'));
  const action = Object.entries(manifest.node).find(([, value]) => value.exportedName === 'transferPoints')[0];
  await fetch(base + '/exchange-points', { method: 'POST', headers: { Cookie: demo.cookie, 'Next-Action': action, 'Content-Type': 'text/plain', Accept: 'text/x-component' }, body: JSON.stringify([{ senderId: demo.id, receiverId: member.id, amount: 5 }]) });
  check(await points(member.id), 120, 'Demo transfers cannot credit real member');
  const order = await api('/api/place-order', member.cookie, { productId: products[0], quantity: 1 });
  check(order.status, 201, 'Normal order still succeeds');
  check((await api('/api/order-confirm/' + order.data.orderId, admin.cookie, { action: 'canceled' })).status, 200, 'Admin cancellation refunds safely');
  check(await points(member.id), 120, 'Admin cancellation refund is exact');
  check((await api('/api/order-confirm/' + order.data.orderId, admin.cookie, { action: 'canceled' })).status, 400, 'Admin cannot refund twice');
  check((await api('/api/transactions?paged=1&limit=1', member.cookie)).data.items.length, 1, 'Transaction history paginated');
  const suspend = { action: 'suspend-member', id: member.id, suspended: true, reason: 'Test suspension control' };
  check((await api('/api/admin', member.cookie, suspend)).status, 403, 'Members cannot suspend accounts');
  check((await api('/api/admin', admin.cookie, { ...suspend, id: admin.id })).status, 403, 'Admin cannot suspend own account');
  check((await api('/api/admin', admin.cookie, suspend)).status, 200, 'Admin can suspend a member');
  check((await api('/api/get-orders', member.cookie)).status, 401, 'Suspension revokes existing access');
  check((await api('/api/auth/login', null, { email: member.email, password })).status, 401, 'Suspended account cannot sign in');
  check((await api('/api/admin', admin.cookie, { ...suspend, suspended: false })).status, 200, 'Admin can restore a member');
  check((await api('/api/auth/login', null, { email: member.email, password })).status, 200, 'Restored member can sign in again');
  console.log(`${checks} admin and pagination checks passed.`);
} finally {
  const ids = accounts.map(account => account.id);
  for (const name of ['users', 'profiles']) await db.collection(name).deleteMany({ _id: { $in: ids } });
  for (const name of ['orders', 'transactions', 'notifications', 'password_resets']) await db.collection(name).deleteMany({ user_id: { $in: ids } });
  await db.collection('products').deleteMany({ _id: { $in: products } });
  await db.collection('posts').deleteMany({ _id: { $in: posts } });
  await db.collection('admin_audit').deleteMany({ actor_id: { $in: ids } });
  for (const url of uploads) await unlink(path.join(process.env.UPLOAD_DIR || 'public/uploads', path.basename(url))).catch(() => {});
  await client.close();
}
