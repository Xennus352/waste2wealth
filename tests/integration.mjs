import assert from 'node:assert/strict';
import { randomUUID, createHash } from 'node:crypto';
import { readFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import env from '@next/env';
import { MongoClient } from 'mongodb';
env.loadEnvConfig(process.cwd());
const base = process.env.W2W_TEST_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Tests only run against a local server.');
const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
const run = randomUUID();
const password = randomUUID() + 'Aa1!';
const emails = ['buyer', 'seller', 'stranger'].map(role => `w2w-test-${role}-${run}@example.invalid`);
const users = [], uploads = [], postIds = [], productIds = [];
let checks = 0;
function check(value, expected, label) { assert.deepEqual(value, expected, label); checks++; }
async function api(route, cookie, body, extra = {}) {
  if (body && ['/api/create-product', '/api/create-post'].includes(route) && body.images === undefined) body = { ...body, images: [{ fileName: 'fixture.png', fileData: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF1EAAAAASUVORK5CYII=' }] };
  const response = await fetch(base + route, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json', 'X-Real-IP': run }), ...(cookie ? { Cookie: cookie } : {}), ...extra },
    body: body === undefined ? undefined : JSON.stringify(body), redirect: 'manual',
  });
  const data = await response.json();
  return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0], response };
}
async function points(id) { return (await db.collection('profiles').findOne({ _id: id })).points; }
try {
  check((await api('/api/health')).status, 200, 'Database health');
  check((await api('/api/get-orders')).status, 401, 'Anonymous orders denied');
  check((await api('/api/auth/signup', null, { email: emails[0], password: 'short' })).status, 400, 'Short password denied');
  for (const email of emails) {
    const result = await api('/api/auth/signup', null, { email, password, fullName: 'Integration Test' });
    check(result.status, 200, 'Signup succeeds');
    assert.match(result.response.headers.get('set-cookie'), /HttpOnly/i);
    assert.match(result.response.headers.get('set-cookie'), /Secure/i);
    users.push({ id: result.data.user.id, email, cookie: result.cookie });
  }
  const [buyer, seller, stranger] = users;
  check((await api('/api/auth/signup', null, { email: buyer.email, password })).status, 409, 'Duplicate email denied');
  check((await api('/api/auth/login', null, { email: buyer.email, password: 'invalid' })).status, 401, 'Wrong password denied');
  check((await api('/api/add-points', buyer.cookie, { amount: 100000 })).status, 403, 'Unverified point credits denied');
  check((await api('/api/create-post', buyer.cookie, { description: 'cross-origin' }, { Origin: 'https://attacker.invalid' })).status, 403, 'Cross-origin writes denied');
  check((await api('/api/update-profile', buyer.cookie, { display_name: 'Buyer', phone: 'test-phone', points: 100000 })).status, 200, 'Profile update');
  check(await points(buyer.id), 100, 'Profile cannot modify points');
  check((await api(`/api/user-profile/${buyer.id}`, stranger.cookie)).data.phone, '', 'Phone kept private');
  const image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jF1EAAAAASUVORK5CYII=';
  const post = await api('/api/create-post', buyer.cookie, { description: 'Integration test post', tags: ['plastic'], images: [{ fileData: image, fileName: 'test.png' }] });
  check(post.status, 200, 'Post creation with upload');
  const postId = post.data.post.id;
  postIds.push(postId); uploads.push(...post.data.post.image_url);
  const imageResponse = await fetch(base + uploads[0]);
  check(imageResponse.status, 200, 'Runtime image retrieval');
  check(imageResponse.headers.get('content-type'), 'image/png', 'Image MIME type');
  check((await api('/api/delete-post', stranger.cookie, { post_id: postId })).status, 403, 'Other user cannot delete post');
  await Promise.all(Array.from({ length: 5 }, () => api('/api/like-post', seller.cookie, { post_id: postId })));
  check((await api(`/api/get-post-likes?postId=${postId}`, seller.cookie)).data.count, 1, 'Concurrent likes stay unique');
  check((await api('/api/add-comment', seller.cookie, { postId, text: 'Test comment' })).status, 200, 'Comment creation');
  check((await api(`/api/get-comment/${postId}`, buyer.cookie)).data.length, 1, 'Comments retrieved');
  const feed = await api('/api/get-post', buyer.cookie);
  const own = feed.data.find(post => post.id === postId);
  check(own.profiles.phone, undefined, 'Feed does not expose phone');
  check(own.profiles.email, undefined, 'Feed does not expose email');
  const product = await api('/api/create-product', seller.cookie, { title: 'Test product', description: 'Integration only', price: 40, stock: 1, tags: [] });
  check(product.status, 200, 'Product creation');
  if (product.data.product.photo) uploads.push(product.data.product.photo);
  const productId = product.data.product.id; productIds.push(productId);
  check((await api('/api/create-product', seller.cookie, { title: 'Invalid', description: 'Invalid', price: -1, stock: 1 })).status, 400, 'Negative price denied');
  const payload = { productId, quantity: 1, buyerInfo: { name: 'Test', email: buyer.email, phone: 'test', address: 'test' } };
  check((await api('/api/place-order', seller.cookie, payload)).status, 400, 'Self purchase denied');
  const orders = await Promise.all(Array.from({ length: 5 }, () => api('/api/place-order', buyer.cookie, payload)));
  check(orders.filter(r => r.status === 201).length, 1, 'Only one concurrent purchase gets stock');
  const orderId = orders.find(r => r.status === 201).data.orderId;
  check(await points(buyer.id), 60, 'Buyer charged once');
  check((await api(`/api/order-confirm/${orderId}`, stranger.cookie, { action: 'confirmed' })).status, 403, 'Unrelated user cannot confirm');
  const cancels = await Promise.all(Array.from({ length: 4 }, () => api(`/api/order-confirm/${orderId}`, buyer.cookie, { action: 'canceled' })));
  check(cancels.filter(r => r.status === 200).length, 1, 'Concurrent cancellation processes once');
  check(await points(buyer.id), 100, 'Buyer refunded exactly once');
  check((await db.collection('products').findOne({ _id: productId })).quality, 1, 'Stock restored once');
  const key = randomUUID();
  const retries = await Promise.all(Array.from({ length: 4 }, () => api('/api/place-order', buyer.cookie, payload, { 'Idempotency-Key': key })));
  check(retries.every(r => [200, 201].includes(r.status)), true, 'Repeated order key succeeds safely');
  check(new Set(retries.map(r => r.data.orderId)).size, 1, 'Repeated key returns same order');
  check(await points(buyer.id), 60, 'Idempotent order charged once');
  const confirmed = await Promise.all(Array.from({ length: 4 }, () => api(`/api/order-confirm/${retries[0].data.orderId}`, seller.cookie, { action: 'confirmed' })));
  check(confirmed.filter(r => r.status === 200).length, 1, 'Concurrent confirmation processes once');
  check(await points(seller.id), 140, 'Seller credited exactly once');
  check((await api('/api/get-orders?userId=' + buyer.id, stranger.cookie)).status, 403, 'Order history ownership enforced');
  const manifest = JSON.parse(await readFile('.next/server/server-reference-manifest.json', 'utf8'));
  const action = Object.entries(manifest.node).find(([, item]) => item.exportedName === 'transferPoints')?.[0];
  assert.ok(action, 'Transfer action is built');
  async function transfer(amount) {
    const result = await fetch(base + '/exchange-points', { method: 'POST', headers: { Cookie: buyer.cookie, 'Next-Action': action, 'Content-Type': 'text/plain', Accept: 'text/x-component' }, body: JSON.stringify([{ senderId: stranger.id, receiverId: stranger.id, amount }]) });
    assert.equal(result.status, 200);
    return result.text();
  }
  await transfer(10);
  check(await points(buyer.id), 50, 'Transfer sender comes from session');
  check(await points(stranger.id), 110, 'Transfer recipient credited');
  await Promise.all(Array.from({ length: 5 }, () => transfer(20)));
  check(await points(buyer.id), 10, 'Concurrent transfers cannot overdraw');
  check(await points(stranger.id), 150, 'Concurrent transfer credits match debits');
  await transfer(-5); await transfer(0.5);
  check(await points(buyer.id), 10, 'Invalid transfers do not alter balances');
  check((await api('/api/auth/update-password', buyer.cookie, { password: 'replacement-password' })).status, 403, 'Password change needs current password');
  check((await api('/api/auth/update-password', buyer.cookie, { currentPassword: password, password: 'replacement-password' })).status, 200, 'Authenticated password change');
  check((await api('/api/auth/me', buyer.cookie)).data.user, null, 'Old sessions revoked on password change');
  const login = await api('/api/auth/login', null, { email: buyer.email, password: 'replacement-password' });
  check(login.status, 200, 'New password can sign in');
  const resetToken = randomUUID() + randomUUID();
  await db.collection('password_resets').insertOne({ _id: createHash('sha256').update(resetToken).digest('hex'), user_id: buyer.id, expires_at: new Date(Date.now() + 60000).toISOString() });
  check((await api('/api/auth/reset-password', null, { token: resetToken, password: 'reset-replacement-password' })).status, 200, 'Reset token works');
  check((await api('/api/auth/reset-password', null, { token: resetToken, password: 'reset-replacement-password' })).status, 400, 'Reset token cannot be reused');
  check((await api('/api/auth/me', login.cookie)).data.user, null, 'Reset revokes old session');
  check((await api('/api/auth/logout', seller.cookie, {})).status, 200, 'Logout');
  check((await api('/api/auth/me', seller.cookie)).data.user, null, 'Copied logout cookie revoked');
  // A dedicated identity keeps this throttle check independent of real accounts.
  const throttleEmail = 'w2w-test-throttle-' + run + '@example.invalid';
  let throttled;
  for (let i = 0; i < 16; i++) throttled = await api('/api/auth/login', null, { email: throttleEmail, password });
  check(throttled.status, 429, 'Login attempts throttled');
  console.log(`${checks} integration checks passed.`);
} finally {
  // Delete only this run's disposable records, never pre-existing data.
  const found = await db.collection('users').find({ email: { $in: emails } }).toArray();
  const ids = found.map(u => u._id);
  for (const name of ['users', 'profiles']) await db.collection(name).deleteMany({ _id: { $in: ids } });
  for (const name of ['orders', 'transactions', 'notifications', 'password_resets']) await db.collection(name).deleteMany({ user_id: { $in: ids } });
  await db.collection('products').deleteMany({ _id: { $in: productIds } });
  await db.collection('posts').deleteMany({ _id: { $in: postIds } });
  for (const name of ['likes', 'comments']) await db.collection(name).deleteMany({ post_id: { $in: postIds } });
  for (const url of uploads) await unlink(path.join(process.env.UPLOAD_DIR || 'public/uploads', path.basename(url))).catch(() => {});
  await client.close();
}
