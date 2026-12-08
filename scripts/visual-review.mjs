// Local read-only review proxy. Temporary reviewer account is removed on shutdown.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { writeFile, unlink } from 'node:fs/promises';
import env from '@next/env';
import { MongoClient } from 'mongodb';
env.loadEnvConfig(process.cwd());
const base='http://localhost:3000';
const email=`w2w-visual-${randomUUID()}@example.invalid`;
const signup=await fetch(base+'/api/auth/signup',{method:'POST',headers:{'Content-Type':'application/json','X-Real-IP':randomUUID()},body:JSON.stringify({email,password:randomUUID()+'Aa1!',fullName:'Workspace reviewer'})});
const data=await signup.json();if(!signup.ok)throw new Error('Review account setup failed');
const id=data.user.id,cookie=signup.headers.get('set-cookie')?.split(';')[0];
const client=await new MongoClient(process.env.MONGODB_URI).connect(),db=client.db(process.env.MONGODB_DB||'waste2wealth');
await db.collection('users').updateOne({_id:id},{$set:{role:'admin'}});
await writeFile('/tmp/w2w-visual-review.json',JSON.stringify({id,email}),{mode:0o600});
const server=http.createServer(async(req,res)=>{
 if(req.method!=='GET'){res.writeHead(405);res.end('Read-only visual review');return;}
 try{
  const requestUrl=new URL(req.url,base),lang=requestUrl.searchParams.get('review-lang'),theme=requestUrl.searchParams.get('review-theme');requestUrl.searchParams.delete('review-lang');requestUrl.searchParams.delete('review-theme');
  const headers={...req.headers,cookie};delete headers.host;delete headers['accept-encoding'];
  const upstream=await fetch(requestUrl,{headers,redirect:'manual'});
  const outputHeaders=Object.fromEntries(upstream.headers);delete outputHeaders['content-encoding'];delete outputHeaders['content-length'];delete outputHeaders['set-cookie'];
  let body=Buffer.from(await upstream.arrayBuffer());
  if((lang||theme)&&upstream.headers.get('content-type')?.includes('text/html')){
   const preferenceScript=`<script>${lang==='my'?"localStorage.setItem('w2w-language','my');":""}${theme==='dark'?"localStorage.setItem('theme','dark');":""}</script>`;
   body=Buffer.from(body.toString().replace('<head>','<head>'+preferenceScript));
  }
  res.writeHead(upstream.status,outputHeaders);res.end(body);
 }catch{res.writeHead(502);res.end('Review proxy unavailable');}
});
server.listen(3200,'127.0.0.1',()=>console.log('Read-only review proxy ready at http://127.0.0.1:3200'));
let stopping=false;
async function stop(){if(stopping)return;stopping=true;server.close();await db.collection('users').deleteOne({_id:id});await db.collection('profiles').deleteOne({_id:id});await unlink('/tmp/w2w-visual-review.json').catch(()=>{});await client.close();process.exit(0);}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
