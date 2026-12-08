import env from '@next/env';
import { MongoClient } from 'mongodb';
import { randomUUID } from 'node:crypto';
env.loadEnvConfig(process.cwd());
const email = String(process.argv[2] || '').trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Usage: npm run admin:grant -- account@example.com');
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
try {
  await client.connect(); const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
  const user = await db.collection('users').findOne({ email });
  if (!user) throw new Error('Account not found. Sign up with this email first, then run this command again.');
  if (user.is_demo) throw new Error('Demo accounts cannot become administrators.');
  await client.withSession(session => session.withTransaction(async () => {
    await db.collection('users').updateOne({ _id: user._id }, { $set: { role: 'admin', updated_at: new Date().toISOString() } }, { session });
    await db.collection('admin_audit').insertOne({ _id: randomUUID(), actor_id: 'local-provisioning', action: 'grant-admin', resource: 'users', target_id: user._id, reason: 'Account explicitly designated by the project owner.', created_at: new Date().toISOString() }, { session });
  }));
  console.log(`Administrator access enabled for ${email}.`);
} finally { await client.close(); }
