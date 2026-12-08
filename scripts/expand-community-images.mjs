import { readFile, writeFile, access } from 'node:fs/promises';
import sharp from 'sharp';
const selection=JSON.parse(await readFile('scripts/community-photo-selection.json','utf8'));
const manifest=JSON.parse(await readFile('public/community/credits.json','utf8')).filter(photo=>!selection.some(item=>item.key===photo.key)).map(photo=>({...photo,topic:photo.topic||photo.key,variant:photo.variant||0}));
const headers={'User-Agent':'Waste2Wealth-community-preview/1.0'};
const params=new URLSearchParams({action:'query',titles:selection.map(item=>'File:'+item.title).join('|'),prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'800',format:'json'});
const res=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{headers,signal:AbortSignal.timeout(30000)});if(!res.ok)throw new Error('Metadata '+res.status);const pages=Object.values((await res.json()).query.pages);
const strip=value=>(value||'').replace(/<[^>]*>/g,'').replaceAll('&amp;','&');
for(const item of selection){
 const page=pages.find(page=>page.title===('File:'+item.title).replaceAll('_',' '));const info=page?.imageinfo?.[0];if(!info)throw new Error('Missing image '+item.title);
 const license=strip(info.extmetadata.LicenseShortName?.value);if(!/CC0|CC BY|Public domain/.test(license))throw new Error('Unsupported license '+license);
 const destination='public/community/'+item.key+'.webp';
 if(!await access(destination).then(()=>true).catch(()=>false)) {
   let response;
   for(let attempt=0;attempt<4;attempt++) { response=await fetch(info.thumburl||info.url,{headers,signal:AbortSignal.timeout(30000)}); if(response.status!==429) break; await new Promise(resolve=>setTimeout(resolve,Math.min(30000,Number(response.headers.get('retry-after')||5)*1000))); }
   if(!response.ok)throw new Error('Image '+response.status+' '+item.title);
   await sharp(await response.arrayBuffer()).rotate().resize({width:900,height:900,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toFile(destination);
   await new Promise(resolve=>setTimeout(resolve,1000));
 }
 manifest.push({...item,path:'/community/'+item.key+'.webp',author:strip(info.extmetadata.Artist?.value||info.extmetadata.Credit?.value),source:info.descriptionurl,license,licenseUrl:info.extmetadata.LicenseUrl?.value||'https://creativecommons.org/publicdomain/zero/1.0/',usage:'Reference imagery for generated community records.',changes:'Resized and converted to WebP; no content changes.'});
 console.log(item.key+': saved');
}
await writeFile('public/community/credits.json',JSON.stringify(manifest,null,2));console.log(manifest.length+' distinct attributed images ready.');
