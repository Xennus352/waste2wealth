import { randomUUID } from 'node:crypto';
import env from '@next/env';
import { MongoClient } from 'mongodb';

env.loadEnvConfig(process.cwd());

const batch = 'market-demo-v3';
const sellerId = `${batch}-seller`;
const now = new Date().toISOString();

const products = [
  ['Flower basket', '', 'Hand-woven basket from recycled paper rope, perfect for fresh flowers.', '/community/basket.webp', 'Paper', 5000, 4],
  ['Plastic flower planter', '', 'A reused plastic container turned into a bright flower planter.', '/community/planter.webp', 'Plastic', 7000, 20],
  ['Reclaimed wood bookshelf', '', 'Small bookshelf built from leftover wood offcuts.', '/community/bookshelf.webp', 'Wood', 10000, 17],
  ['Can pencil holder', '', 'Cleaned aluminium cans made into a desk organiser.', '/community/pencil.webp', 'Metal', 3500, 12],
  ['Bottle flower vase', '', 'Glass bottle cleaned and decorated for flower stems.', '/community/vase.webp', 'Glass', 6000, 9],
  ['Tyre garden stool', '', 'A sturdy garden stool made from a used tyre.', '/community/tire.webp', 'Tire', 8500, 6],
  ['Recycled paper notebook', '', 'Blank sides collected and bound into a daily notebook.', '/community/notebook.webp', 'Paper', 2500, 30],
  ['Wooden phone stand', '', 'Simple phone stand crafted from timber remnants.', '/community/stand.webp', 'Wood', 4500, 14],
  ['Reusable fabric tote', '', 'Fabric offcuts sewn into a strong shopping bag.', '/community/tote.webp', 'Other', 5500, 22],
  ['Bottle lantern', '', 'A decorative lantern made from a glass bottle.', '/community/lamp.webp', 'Glass', 7500, 8],
  ['Woven paper basket', '', 'Another paper-rope basket with a different weave pattern.', '/community/basket-2.webp', 'Paper', 4800, 11],
  ['Painted bookshelf', '', 'Compact shelf with a painted recycled finish.', '/community/bookshelf-2.webp', 'Wood', 9200, 5],
];

const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
  await client.withSession(session => session.withTransaction(async () => {
    for (const doc of [
      { _id: sellerId, id: sellerId, is_demo: true, seed_batch: batch, display_name: 'Eco Maker', full_name: 'Eco Maker', user_id: sellerId, points: 0, created_at: now, updated_at: now },
    ]) {
      const existing = await db.collection('profiles').findOne({ _id: doc._id }, { session });
      if (existing && existing.seed_batch !== batch) throw new Error(`Refusing to overwrite profile ${doc._id}`);
      await db.collection('profiles').updateOne({ _id: doc._id }, { $setOnInsert: doc }, { upsert: true, session });
    }
    for (const [title, description, fullDescription, photo, tag, price, quality] of products) {
      const id = `${batch}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const doc = {
        _id: id, id, is_demo: true, seed_batch: batch,
        title, description: fullDescription || description, photo, tags: [tag],
        price, quality, ownerId: sellerId, updated_at: now, created_at: now,
      };
      const existing = await db.collection('products').findOne({ _id: id }, { session });
      if (existing && existing.seed_batch !== batch) throw new Error(`Refusing to overwrite product ${id}`);
      await db.collection('products').updateOne({ _id: id }, { $setOnInsert: doc }, { upsert: true, session });
    }
  }));
  console.log(JSON.stringify({ inserted: products.length, seller: sellerId }));
} finally {
  await client.close();
}
