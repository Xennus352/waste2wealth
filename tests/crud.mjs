import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import env from '@next/env';
import { MongoClient } from 'mongodb';
env.loadEnvConfig(process.cwd());
const base=process.env.W2W_TEST_BASE_URL||'http://localhost:3000';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw new Error('Local server required');
const client=await new MongoClient(process.env.MONGODB_URI).connect(),db=client.db(process.env.MONGODB_DB||'waste2wealth');
const run=randomUUID(),password=randomUUID()+'Aa1!';let checks=0;const users=[],ids={products:[],posts:[],comments:[],notifications:[],settings:[]};
const check=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);checks++;};
async function api(route,cookie,body,headers={}){const response=await fetch(base+route,{method:body===undefined?'GET':'POST',headers:{'Content-Type':'application/json','X-Real-IP':run,...(cookie?{Cookie:cookie}:{}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)}),redirect:'manual'});return{status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};}
async function crud(resource,action,id,data={},cookie=users[0]?.cookie){return api('/api/admin',cookie,{resource,action,id,data,reason:'Integration CRUD verification'});}
async function record(resource,id,archived=false){const res=await api(`/api/admin?resource=${resource}&id=${id}&archived=${archived?'1':'0'}`,users[0].cookie);return res.data.items[0];}
const balance=async id=>(await db.collection('profiles').findOne({_id:id})).points;
let originalSetting;
try{
 for(const role of ['admin','buyer','seller']){const email=`w2w-crud-${role}-${run}@example.invalid`,res=await api('/api/auth/signup',null,{email,password,fullName:'CRUD '+role});check(res.status,200,'Signup fixture');users.push({id:res.data.user.id,cookie:res.cookie,email});}
 const [admin,buyer,seller]=users;await db.collection('users').updateOne({_id:admin.id},{$set:{role:'admin'}});
 check((await crud('products','create',null,{title:'Denied'},buyer.cookie)).status,403,'Member cannot use CRUD');
 check((await crud('audit','delete','invalid')).status,400,'Audit history is immutable');
 const memberData={full_name:'CRUD Created Member',email:`w2w-crud-created-${run}@example.invalid`,password,role:'user',phone:'test',bio:'Created in integration test'};
 const createdUser=await crud('users','create',null,memberData);check(createdUser.status,201,'Create member');const member=createdUser.data.id;users.push({id:member});
 check(await balance(member),0,'Admin-created account starts with no invented balance');
 check((await crud('users','update',member,{...memberData,full_name:'CRUD Renamed Member',phone:'updated'})).status,200,'Update member');
 const viewUser=await record('users',member);check(viewUser.full_name,'CRUD Renamed Member','Read member');check(viewUser.password_hash,undefined,'No password hash exposed');check(viewUser.profile[0].phone,'updated','Profile and user stay synchronized');
 check((await crud('users','delete',admin.id)).status,403,'Cannot delete active administrator');
 check((await crud('users','delete',member)).status,200,'Delete member');check(await record('users',member),undefined,'Deleted member excluded');
 check((await crud('users','restore-record',member)).status,200,'Restore member');check((await api('/api/auth/login',null,{email:memberData.email,password})).status,200,'Restored account authenticates');
 const productData={title:run+' Original product',description:'CRUD listing description',ownerId:seller.id,price:10,quality:10,tags:['Other'],photo:'/community/basket.webp'};
 const createdProduct=await crud('products','create',null,productData);check(createdProduct.status,201,'Create product');const product=createdProduct.data.id;ids.products.push(product);
 check((await crud('products','update',product,{...productData,title:run+' Edited product',price:12})).status,200,'Update product');check((await record('products',product)).price,12,'Read changed price');
 check((await crud('products','update',product,{...productData,ownerId:buyer.id})).status,409,'Seller cannot be silently reassigned');
 check((await crud('products','delete',product)).status,200,'Delete product');check((await api(`/api/get-product?q=${run}`,buyer.cookie)).data.length,0,'Deleted product absent from marketplace');
 check((await api('/api/place-order',buyer.cookie,{productId:product,quantity:1})).status,404,'Deleted product cannot be bought');
 check((await crud('products','restore-record',product)).status,200,'Restore product');
 const postData={description:run+' Original post',user_id:seller.id,tags:['Other'],image_url:['/community/basket.webp']};
 const createdPost=await crud('posts','create',null,postData);check(createdPost.status,201,'Create post');const post=createdPost.data.id;ids.posts.push(post);
 check((await crud('posts','update',post,{...postData,description:run+' Edited post'})).status,200,'Update post');check((await record('posts',post)).description,run+' Edited post','Read post');
 const createdComment=await crud('comments','create',null,{content:'Original comment',post_id:post,user_id:buyer.id});check(createdComment.status,201,'Create comment');const comment=createdComment.data.id;ids.comments.push(comment);
 check((await crud('comments','update',comment,{content:'Edited comment'})).status,200,'Update comment');check((await record('comments',comment)).content,'Edited comment','Read comment');
 check((await crud('comments','delete',comment)).status,200,'Delete comment');check((await api('/api/get-comment/'+post,buyer.cookie)).data.length,0,'Deleted comment hidden from members');
 check((await crud('comments','restore-record',comment)).status,200,'Restore comment');check((await api('/api/get-comment/'+post,buyer.cookie)).data.length,1,'Restored comment visible');
 check((await crud('posts','delete',post)).status,200,'Delete post');check((await crud('posts','restore-record',post)).status,200,'Restore post');
 const createdNotification=await crud('notifications','create',null,{title:run,message:'Original notice',user_id:buyer.id,read:false});check(createdNotification.status,201,'Create notification');const notification=createdNotification.data.id;ids.notifications.push(notification);
 check((await crud('notifications','update',notification,{title:run,message:'Edited notice',user_id:buyer.id,read:true})).status,200,'Update notification');check((await record('notifications',notification)).read,true,'Read notification');
 check((await crud('notifications','delete',notification)).status,200,'Delete notification');check((await api('/api/get-notifications',buyer.cookie)).data.notifications.some(item=>item.id===notification),false,'Deleted notification not delivered');
 check((await crud('notifications','restore-record',notification)).status,200,'Restore notification');
 const buyerBefore=await balance(buyer.id);
 const createdOrder=await crud('orders','create',null,{buyer_id:buyer.id,product_id:product,quantity:2,buyerName:'Test Buyer'});check(createdOrder.status,201,'Admin creates order through checkout');const order=createdOrder.data.orderId;
 check(await balance(buyer.id),buyerBefore-24,'Order creation debits exact amount');
 check((await crud('orders','update',order,{buyerName:'Updated Buyer',buyerAddress:'Updated address',status:'pending'})).status,200,'Update order contact details');check((await record('orders',order)).buyerAddress,'Updated address','Read fulfillment address');
 check((await crud('orders','delete',order)).status,200,'Delete pending order');check(await balance(buyer.id),buyerBefore,'Pending order refunded before deletion');check((await record('orders',order,true)).status,'canceled','Deleted order lifecycle retained');
 check((await crud('orders','restore-record',order)).status,200,'Restore order record');check((await record('orders',order)).status,'canceled','Restore does not debit twice');
 check((await crud('orders','update',order,{status:'pending'})).status,409,'Settled order cannot be reopened');
 const adjustment=await api('/api/admin',admin.cookie,{action:'adjust-points',id:buyer.id,amount:15,reason:'CRUD manual point adjustment'},{'Idempotency-Key':randomUUID()});check(adjustment.status,200,'Create point record');
 const tx=await db.collection('transactions').findOne({user_id:buyer.id,reason:'CRUD manual point adjustment'});
 check((await crud('transactions','update',tx._id,{reason:'Updated transaction explanation'})).status,200,'Update transaction note');
 check((await crud('transactions','update',tx._id,{reason:'Invalid amount rewrite',amount:100000})).status,409,'Ledger amount cannot be rewritten without balancing');
 check((await crud('transactions','delete',tx._id)).status,200,'Delete adjustment reverses points');check(await balance(buyer.id),buyerBefore,'Adjustment reversal restores balance');
 check((await crud('transactions','delete',tx._id)).status,409,'Adjustment cannot reverse twice');check((await crud('transactions','restore-record',tx._id)).status,409,'Reversal cannot be undone without a new transaction');
 originalSetting=await db.collection('settings').findOne({key:'community_enabled'});
 if(!originalSetting){
  const createdSetting=await crud('settings','create',null,{key:'community_enabled',value:false});check(createdSetting.status,201,'Create feature switch');ids.settings.push(createdSetting.data.id);
  check((await api('/api/create-post',buyer.cookie,{description:'Disabled feature',images:[]})).status,503,'Feature switch controls posting');
  check((await crud('settings','update',createdSetting.data.id,{key:'community_enabled',value:true})).status,200,'Update feature switch');
  check((await record('settings',createdSetting.data.id)).value,true,'Read feature switch');
  check((await crud('settings','delete',createdSetting.data.id)).status,200,'Delete feature switch restores default');
  check((await crud('settings','restore-record',createdSetting.data.id)).status,200,'Restore feature switch');
 }
 check(await db.collection('admin_audit').countDocuments({actor_id:admin.id})>20,true,'Every CRUD action audited');
 console.log(`${checks} full admin CRUD checks passed.`);
}finally{
 const memberIds=users.map(user=>user.id);
 for(const name of ['users','profiles'])await db.collection(name).deleteMany({_id:{$in:memberIds}});
 for(const [collection,values]of Object.entries(ids))await db.collection(collection).deleteMany({_id:{$in:values}});
 for(const name of ['orders','transactions','notifications'])await db.collection(name).deleteMany({user_id:{$in:memberIds}});
 await db.collection('admin_audit').deleteMany({actor_id:{$in:memberIds}});await client.close();
}
