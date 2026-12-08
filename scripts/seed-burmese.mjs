import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import env from '@next/env';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
env.loadEnvConfig(process.cwd());
const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
const batch = 'burmese-demo-v1';
const primary = `${batch}-member-00`;
const email = 'demo@waste2wealth.example';
const credentialPath = 'data/demo-access.json';
const names = ['အောင်မင်း', 'မေသက်', 'သီရိ', 'ထက်အောင်', 'စုမြတ်', 'မင်းခန့်', 'နန်းခင်', 'သော်ဇင်', 'ဖြူစင်', 'ဝေယံ'];
const places = ['ရန်ကုန်', 'မန္တလေး', 'ပုသိမ်', 'တောင်ကြီး', 'မော်လမြိုင်'];
const goods = [
  ['စက္ကူခြင်းတောင်း', 'Paper', 'သတင်းစာဟောင်းများကို လိပ်၍ လက်ဖြင့်ရက်လုပ်ထားသော ခြင်းတောင်း ဖြစ်ပါသည်။'],
  ['ပလတ်စတစ်ပန်းအိုး', 'Plastic', 'ပလတ်စတစ်ဘူးဟောင်းကို သန့်စင်ကာ အပင်စိုက်ရန် ပြန်လည်ပြုပြင်ထားပါသည်။'],
  ['သစ်သားစာအုပ်စင်', 'Wood', 'ကျန်ရှိသောသစ်သားများဖြင့် ပြန်လည်ပြုလုပ်ထားသော စာအုပ်စင် ဖြစ်ပါသည်။'],
  ['သတ္တုခဲတံထည့်ခွက်', 'Metal', 'သံဘူးဟောင်းကို အစွန်းများချောမွေ့အောင် ပြုလုပ်ပြီး အသုံးပြုနိုင်အောင် ပြင်ဆင်ထားပါသည်။'],
  ['ဖန်ပုလင်းပန်းအိုး', 'Glass', 'ဖန်ပုလင်းဟောင်းကို ဆေးကြော၍ ပန်းစိုက်ရန် အလှဆင်ထားပါသည်။'],
  ['တာယာဥယျာဉ်ထိုင်ခုံ', 'Tire', 'တာယာဟောင်းကို သန့်စင်ကာ ခိုင်ခံ့သောဥယျာဉ်ထိုင်ခုံအဖြစ် ပြန်လည်အသုံးပြုထားပါသည်။'],
  ['စက္ကူမှတ်စုစာအုပ်', 'Paper', 'တစ်ဖက်လွတ်စက္ကူများကို စုစည်းချုပ်လုပ်ထားသော နေ့စဉ်မှတ်စုစာအုပ် ဖြစ်ပါသည်။'],
  ['သစ်သားဖုန်းတင်စင်', 'Wood', 'သစ်သားအပိုင်းအစများဖြင့် ဖုန်းကြည့်ရန် အဆင်ပြေသော တင်စင်ကို ပြုလုပ်ထားပါသည်။'],
  ['အဝတ်စဈေးဝယ်အိတ်', 'Other', 'အဝတ်စအကြွင်းအကျန်များကို ဆက်စပ်ချုပ်လုပ်ထားသော ပြန်လည်အသုံးပြုနိုင်သည့် အိတ် ဖြစ်ပါသည်။'],
  ['ဖန်ပုလင်းမီးအိမ်', 'Glass', 'ဖန်ပုလင်းဟောင်းကို အလှဆင်၍ မီးအိမ်အဖြစ် ပြန်လည်ဖန်တီးထားပါသည်။'],
];
const postsText = [
  'ဒီနေ့ အိမ်မှာရှိတဲ့ စက္ကူဟောင်းတွေကို သီးခြားခွဲပြီး ပြန်လည်အသုံးပြုဖို့ စုဆောင်းထားပါတယ်။',
  'ပလတ်စတစ်ဘူးဟောင်းတွေနဲ့ ပန်းအိုးလေးတွေ ဖန်တီးပြီး ဟင်းသီးဟင်းရွက် စိုက်ပျိုးထားပါတယ်။',
  'ဈေးဝယ်သွားတိုင်း အဝတ်အိတ် ယူသွားတဲ့အကျင့်လေးကို စတင်လိုက်ပါပြီ။',
  'ဖန်ပုလင်းတွေကို သန့်စင်ပြီး ရေထည့်ပုလင်းအဖြစ် ပြန်သုံးကြည့်ပါတယ်။',
  'အိမ်မှာရှိတဲ့ ပစ္စည်းဟောင်းတစ်ခုကို မပစ်ခင် ပြန်ပြင်သုံးလို့ရမလား စဉ်းစားကြည့်ပါ။',
  'မီးဖိုချောင်က ဟင်းသီးဟင်းရွက်အကြွင်းအကျန်တွေကို မြေဆွေးလုပ်ဖို့ စုထားပါတယ်။',
  'သစ်သားအပိုင်းအစတွေနဲ့ စားပွဲတင် ပစ္စည်းထည့်စင်လေး လုပ်ကြည့်ပါတယ်။',
  'ပတ်ဝန်းကျင်သန့်ရှင်းရေးမှာ ပါဝင်ပြီး ပြန်အသုံးပြုနိုင်တဲ့ ပစ္စည်းတွေကို ခွဲခြားခဲ့ပါတယ်။',
  'မသုံးတော့တဲ့ စာအုပ်တွေကို အခြားသူတွေ ဖတ်ရှုနိုင်ဖို့ မျှဝေလိုပါတယ်။',
  'အမှိုက်လျှော့ချဖို့ ပြန်သုံးနိုင်တဲ့ ရေဘူးနဲ့ ထမင်းဘူးကို နေ့တိုင်း ယူသွားပါတယ်။',
];
try {
  await client.connect(); const db = client.db(process.env.MONGODB_DB || 'waste2wealth');
  const existing = await db.collection('users').findOne({ _id: primary });
  const saved = await readFile(credentialPath, 'utf8').then(JSON.parse).catch(() => null);
  const password = saved?.password || randomBytes(24).toString('base64url');
  const hashes = await Promise.all([bcrypt.hash(password, 12), bcrypt.hash(randomBytes(32).toString('base64url'), 12)]);
  const users = [], profiles = [], products = [], posts = [], orders = [], transactions = [];
  const now = Date.now(); let spent = 0;
  for (let i = 0; i < 50; i++) {
    const suffix = String(i).padStart(2, '0');
    const id = `${batch}-member-${suffix}`; const date = new Date(now - i * 60000).toISOString();
    const name = `နမူနာ ${names[i % 10]} (${places[Math.floor(i / 10)]})`;
    const memberEmail = i === 0 ? email : `demo-${suffix}@waste2wealth.example`;
    const marker = { is_demo: true, seed_batch: batch, created_at: date, updated_at: date };
    users.push({ _id: id, ...marker, email: memberEmail, password_hash: hashes[i === 0 ? 0 : 1], full_name: name, role: 'user' });
    profiles.push({ _id: id, id, user_id: id, ...marker, email: memberEmail, full_name: name, display_name: name, points: 100, avatar_url: null, bio: 'မြန်မာဘာသာ နမူနာအကောင့် ဖြစ်ပါသည်။' });
    const [title, tag, description] = goods[i % goods.length]; const price = 15 + (i % 10) * 5;
    const productId = `${batch}-product-${suffix}`; const seller = `${batch}-member-${String(1 + (i % 49)).padStart(2, '0')}`;
    products.push({ _id: productId, id: productId, ...marker, title: `${title} — ${places[Math.floor(i / 10)]} ${i + 1}`, description: `နမူနာထုတ်ကုန်။ ${description}`, price, quality: 10 + i % 8, tags: [tag], ownerId: seller });
    const postId = `${batch}-post-${suffix}`;
    posts.push({ _id: postId, id: postId, ...marker, user_id: primary, description: `နမူနာပို့စ် ${i + 1}။ ${postsText[i % postsText.length]} ${places[Math.floor(i / 10)]} မှ အကြံဉာဏ်မျှဝေခြင်း ဖြစ်ပါသည်။`, tags: [tag.toLowerCase()], image_url: [] });
    const orderId = `${batch}-order-${suffix}`;
    orders.push({ _id: orderId, id: orderId, ...marker, user_id: primary, buyer_id: primary, seller_id: seller, product_id: productId, quantity: 1, total_price: price, buyerName: 'နမူနာဝယ်သူ', buyerEmail: email, buyerPhone: '', buyerAddress: places[Math.floor(i / 10)], status: 'pending' });
    const transactionId = `${batch}-transaction-${suffix}`;
    transactions.push({ _id: transactionId, id: transactionId, ...marker, user_id: primary, type: 'spend', amount: price, status: 'completed', order_id: orderId, reason: `နမူနာအမှာစာ ${i + 1} အတွက် ပွိုင့်အသုံးပြုခြင်း` });
    spent += price;
  }
  profiles[0].points = 25000 - spent; profiles[0].demo_starting_balance = 25000;
  await client.withSession(session => session.withTransaction(async () => {
    for (const [name, docs] of Object.entries({ users, profiles, products, posts, orders, transactions })) {
      for (const doc of docs) {
        const collision = await db.collection(name).findOne({ _id: doc._id }, { session });
        if (collision && collision.seed_batch !== batch) throw new Error(`Refusing to overwrite non-demo ${name} record`);
      }
      await db.collection(name).bulkWrite(docs.map(doc => ({ updateOne: { filter: { _id: doc._id }, update: { $setOnInsert: doc }, upsert: true } })), { session });
    }
    await db.collection('admin_audit').insertOne({ _id: randomUUID(), actor_id: 'local-seed', action: 'seed-demo', resource: 'demo', reason: 'Inserted Burmese demo content with isolated balances; existing records preserved.', created_at: new Date().toISOString() }, { session });
  }));
  if (!existing || saved) { await mkdir('data', { recursive: true }); await writeFile(credentialPath, JSON.stringify({ email, password, memberId: primary, note: 'Demo-only account. Never use for real transactions.' }, null, 2), { mode: 0o600 }); }
  const counts = {};
  for (const name of ['users', 'profiles', 'products', 'posts', 'orders', 'transactions']) counts[name] = await db.collection(name).countDocuments({ seed_batch: batch });
  console.log(JSON.stringify({ counts, demoEmail: email, credentialsFile: saved || !existing ? credentialPath : 'Existing demo account preserved; no password changed.' }, null, 2));
} finally { await client.close(); }
