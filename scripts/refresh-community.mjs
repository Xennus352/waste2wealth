import { mkdir, writeFile, access } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { MongoClient } from 'mongodb';
import env from '@next/env';
import { batch, names, topics, memberId } from './community-content.mjs';
env.loadEnvConfig(process.cwd());
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
try {
  for (const topic of topics) await access(`public/community/${topic.key}.webp`);
  await client.connect(); const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
  const snapshot = {};
  for (const name of ['users', 'profiles', 'posts', 'products', 'orders', 'transactions']) snapshot[name] = await db.collection(name).find({ seed_batch: batch }).toArray();
  if (Object.values(snapshot).some(rows => rows.length !== 50)) throw new Error('Expected the existing 50-record preview dataset. Run seed:burmese first.');
  await mkdir('backups', { recursive: true });
  const backup = `backups/community-before-refresh-${Date.now()}.json`;
  await writeFile(backup, JSON.stringify(snapshot, null, 2), { mode: 0o600 });
  const timestamp = new Date().toISOString();
  const profileById = new Map(snapshot.profiles.map(row => [row._id, row]));
  const memberName = new Map(names.map((name, index) => [memberId(index), name]));
  const adjustments = new Map();
  await client.withSession(session => session.withTransaction(async () => {
    // Names and images are presentation changes; seeded IDs, credentials and moderation states stay intact.
    for (let i = 0; i < 50; i++) {
      const id = memberId(i), suffix = String(i).padStart(2, '0'), topic = topics[i % 10];
      const marker = { preview_revision: 2 };
      await db.collection('users').updateOne({ _id: id, seed_batch: batch }, { $set: { full_name: names[i], ...marker } }, { session });
      await db.collection('profiles').updateOne({ _id: id, seed_batch: batch }, { $set: { full_name: names[i], display_name: names[i], bio: 'ပြန်လည်အသုံးပြုနိုင်တဲ့ ပစ္စည်းတွေနဲ့ နေ့စဉ်အလေ့အကျင့်လေးတွေကို မျှဝေနေပါတယ်။', ...marker } }, { session });
      await db.collection('posts').updateOne({ _id: `${batch}-post-${suffix}`, seed_batch: batch }, { $set: { user_id: id, description: topic.posts[Math.floor(i / 10)], image_url: [`/community/${topic.key}.webp`], tags: [topic.tag.toLowerCase()], image_source: 'reference-photo', updated_at: new Date(Date.now() - i * 3 * 3600000).toISOString(), ...marker } }, { session });
      // Preserve the seller of a listing if it already has real order activity.
      const product = snapshot.products.find(row => row._id === `${batch}-product-${suffix}`);
      await db.collection('products').updateOne({ _id: product._id, seed_batch: batch }, { $set: { title: topic.title, description: topic.description, photo: `/community/${topic.key}.webp`, image_source: 'reference-photo', tags: [topic.tag], ...marker } }, { session });
      const order = snapshot.orders.find(row => row._id === `${batch}-order-${suffix}`);
      const tx = snapshot.transactions.find(row => row._id === `${batch}-transaction-${suffix}`);
      if (order.preview_revision === 2 || order.status !== 'pending' || !tx || tx.type !== 'spend') continue;
      // Assign a different buyer for each order while keeping its original seller and product.
      const additionalOrders = await db.collection('orders').countDocuments({ product_id: product._id, seed_batch: { $ne: batch } }, { session });
      const seller = additionalOrders ? order.seller_id : id;
      if (!additionalOrders) await db.collection('products').updateOne({ _id: product._id, seed_batch: batch }, { $set: { ownerId: seller } }, { session });
      let buyer = memberId((i + 1) % 50); if (buyer === seller) buyer = memberId((i + 2) % 50);
      const previousBuyer = order.buyer_id || order.user_id;
      if (previousBuyer !== buyer) {
        adjustments.set(previousBuyer, (adjustments.get(previousBuyer) || 0) + order.total_price);
        adjustments.set(buyer, (adjustments.get(buyer) || 0) - order.total_price);
      }
      await db.collection('orders').updateOne({ _id: order._id, seed_batch: batch, status: 'pending' }, { $set: { user_id: buyer, buyer_id: buyer, seller_id: seller, buyerName: memberName.get(buyer), buyerEmail: profileById.get(buyer).email, ...marker } }, { session });
      await db.collection('transactions').updateOne({ _id: tx._id, seed_batch: batch }, { $set: { user_id: buyer, counterparty_id: seller, order_id: order._id, reason: `${topic.title} ဝယ်ယူခြင်း`, ...marker } }, { session });
    }
    for (const [id, amount] of adjustments) {
      if (!amount) continue;
      const result = await db.collection('profiles').updateOne({ _id: id, seed_batch: batch, ...(amount < 0 ? { points: { $gte: -amount } } : {}) }, { $inc: { points: amount } }, { session });
      if (!result.matchedCount) throw new Error('Existing account activity prevents safe reassignment; original balances preserved.');
    }
    await db.collection('admin_audit').insertOne({ _id: randomUUID(), actor_id: 'local-provisioning', action: 'refresh-community-preview', resource: 'demo', reason: 'Distinct authors, clean Burmese content, local reference images, and distributed preview purchases; genuine data preserved.', created_at: timestamp }, { session });
  }));
  const posts = await db.collection('posts').find({ seed_batch: batch }).toArray();
  const products = await db.collection('products').find({ seed_batch: batch }).toArray();
  const orders = await db.collection('orders').find({ seed_batch: batch }).toArray();
  console.log(JSON.stringify({ members: names.length, uniquePostAuthors: new Set(posts.map(row => row.user_id)).size, postsWithImages: posts.filter(row => row.image_url?.length).length, productsWithImages: products.filter(row => row.photo).length, uniqueBuyers: new Set(orders.map(row => row.buyer_id)).size, backup }, null, 2));
} finally { await client.close(); }
