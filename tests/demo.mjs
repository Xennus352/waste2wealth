import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import env from '@next/env';
import { MongoClient } from 'mongodb';
env.loadEnvConfig(process.cwd());
const base = process.env.W2W_TEST_BASE_URL || 'http://localhost:3000';
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Local server required');
const client = await new MongoClient(process.env.MONGODB_URI).connect();
const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
const batch = 'burmese-demo-v1';
try {
  const access = JSON.parse(await readFile('data/demo-access.json', 'utf8'));
  const response = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Real-IP': 'demo-verification' }, body: JSON.stringify({ email: access.email, password: access.password }) });
  assert.equal(response.status, 200, 'Preview credentials work');
  const cookie = response.headers.get('set-cookie')?.split(';')[0];
  const counts = {};
  for (const [name, path] of Object.entries({ products: '/api/get-product', posts: '/api/get-post' })) {
    const ids = new Set(), authors = new Set(), images = new Set(), descriptions = new Set(), titles = new Set(); let offset = 0, more = true;
    while (more) {
      const result = await fetch(base + path + `?paged=1&limit=12&offset=${offset}`, { headers: { Cookie: cookie } });
      assert.equal(result.status, 200); const data = await result.json(); assert.ok(data.items.length <= 12);
      for (const item of data.items) {
        if (item.seed_batch !== batch) continue;
        assert.ok(!ids.has(item.id)); ids.add(item.id); authors.add(item.user_id || item.ownerId);
        assert.ok(name === 'posts' ? item.image_url?.length > 0 : !!item.photo, 'Every record has its related photo');
        images.add(name === 'posts' ? item.image_url[0] : item.photo); descriptions.add(item.description); if (item.title) titles.add(item.title);
        assert.ok(!(item.description + item.title).includes('နမူနာ'), 'No generated prefix in content');
      }
      offset += data.items.length; more = data.hasMore; assert.ok(offset < 10000);
    }
    assert.equal(ids.size, 50); assert.equal(authors.size, 50); assert.equal(images.size, 50); assert.equal(descriptions.size, 50); if (name === "products") assert.equal(titles.size, 50); counts[name] = ids.size;
  }
  const members = await db.collection('profiles').find({ seed_batch: batch }).toArray();
  assert.equal(new Set(members.map(item => item.display_name)).size, 50);
  assert.ok(members.every(item => !item.display_name.includes('နမူနာ')));
  const orders = await db.collection('orders').find({ seed_batch: batch }).toArray();
  const transactions = await db.collection('transactions').find({ seed_batch: batch }).toArray();
  assert.equal(orders.length, 50); assert.equal(new Set(orders.map(item => item.buyer_id)).size, 50);
  assert.equal(transactions.length, 50); assert.equal(new Set(transactions.map(item => item.user_id)).size, 50);
  for (const route of ['/api/get-orders', '/api/transactions']) {
    const result = await fetch(base + route + '?paged=1&limit=12', { headers: { Cookie: cookie } });
    assert.equal(result.status, 200); const data = await result.json();
    assert.ok(data.items.every(row => row.user_id === access.memberId || (route === '/api/get-orders' && row.seller_id === access.memberId)), 'Personal history stays private to its participants');
    assert.ok(data.items.some(row => row.seed_batch === batch), 'Each account has its own activity');
  }
  const credits = JSON.parse(await readFile('public/community/credits.json', 'utf8'));
  assert.equal(credits.length, 50);
  const hashes = await Promise.all(credits.map(async image => createHash("sha256").update(await readFile("public" + image.path)).digest("hex"))); assert.equal(new Set(hashes).size, 50);
  for (const image of credits) { const res = await fetch(base + image.path); assert.equal(res.status, 200); assert.match(res.headers.get('content-type'), /image\//); assert.ok((await res.arrayBuffer()).byteLength > 1000); }
  console.log('Community preview verified: 50 distinct members/authors/sellers/buyers; 50 illustrated posts and listings; 50 private transaction records; all 50 distinct local image assets load; no repeated titles, descriptions or image files.');
} finally { await client.close(); }
