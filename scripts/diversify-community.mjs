import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import env from '@next/env';
import { MongoClient } from 'mongodb';
import { batch, topics } from './community-content.mjs';
import { catalogTitles, listingDescription } from './catalog-variants.mjs';
env.loadEnvConfig(process.cwd());
const manifest=JSON.parse(await readFile('public/community/credits.json','utf8'));
if(manifest.length!==50)throw new Error('Prepare all 50 distinct images first.');
const hashes=await Promise.all(manifest.map(async photo=>createHash('sha256').update(await readFile('public'+photo.path)).digest('hex')));
if(new Set(hashes).size!==50)throw new Error('Duplicate image files found.');
const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000});
try{
 await client.connect();const db=client.db(process.env.MONGODB_DB||'waste2wealth');
 const posts=await db.collection('posts').find({seed_batch:batch}).toArray(),products=await db.collection('products').find({seed_batch:batch}).toArray();
 await mkdir('backups',{recursive:true});await writeFile(`backups/community-before-diversity-${Date.now()}.json`,JSON.stringify({posts,products},null,2),{mode:0o600});
 await client.withSession(session=>session.withTransaction(async()=>{
 for(let index=0;index<50;index++){
  const topic=topics[index%10],variant=Math.floor(index/10),suffix=String(index).padStart(2,'0');
  const image=manifest.find(photo=>(photo.topic||photo.key)===topic.key&&(photo.variant||0)===variant);
  if(!image)throw new Error('Missing topic variant '+topic.key+' '+variant);
  const title=catalogTitles[topic.key][variant];
  await db.collection('products').updateOne({_id:`${batch}-product-${suffix}`,seed_batch:batch},{$set:{title,description:listingDescription(topic.key,variant),photo:image.path,preview_revision:3}},{session});
  let description=topic.posts[variant];
  if(topic.key==='stand'&&variant===1)description='ပစ္စည်းသေးသေးလေးတွေ ထည့်ဖို့ သစ်သားဘူးအဟောင်းကို ပြန်သုံးထားပါတယ်။ အသစ်မဝယ်ခင် ရှိပြီးသားတွေကို အရင်ရှာကြည့်ရတာ သဘောကျလာတယ်။';
  if(topic.key==='stand'&&variant===2)description='သစ်သားသေတ္တာအဟောင်းကို သန့်ရှင်းရေးလုပ်ပြီး ပြန်သုံးချင်ပါတယ်။ အရောင်မပျက်အောင် ထိန်းသိမ်းနည်း သိတဲ့သူရှိရင် မျှဝေပေးပါဦး။';
  if(topic.key==='stand'&&variant===4)description='ဒီလိုသစ်သားထိုင်ခုံလေးတွေက ပြန်ပြင်ပြီး သုံးလို့ကောင်းတယ်နော်။ မပစ်ခင် အဆစ်အဆက်တွေကို ပြန်စစ်ကြည့်ဖို့ လိုပါတယ်။';
  if(topic.key==='lamp'&&variant===4)description='ဘူးသီးခြောက်နဲ့ အလှမီးအိမ် ဖန်တီးထားတာကို တွေ့လို့ မျှဝေတာပါ။ သဘာဝပစ္စည်းတွေကို အသစ်တစ်မျိုး ပြန်ဖန်တီးလို့ရတာ စိတ်ဝင်စားစရာကောင်းတယ်။';
  await db.collection('posts').updateOne({_id:`${batch}-post-${suffix}`,seed_batch:batch},{$set:{description,image_url:[image.path],preview_revision:3}},{session});
 }
 await db.collection('admin_audit').insertOne({_id:randomUUID(),actor_id:'local-provisioning',action:'diversify-community',resource:'demo',reason:'Replace repeated images, titles and descriptions in existing seeded records; preserve owners, balances and orders.',created_at:new Date().toISOString()},{session});
 }));
 const updated=await db.collection('products').find({seed_batch:batch}).toArray();
 console.log(JSON.stringify({records:updated.length,uniqueTitles:new Set(updated.map(row=>row.title)).size,uniqueDescriptions:new Set(updated.map(row=>row.description)).size,uniquePhotos:new Set(updated.map(row=>row.photo)).size,uniqueImageHashes:new Set(hashes).size},null,2));
}finally{await client.close();}
