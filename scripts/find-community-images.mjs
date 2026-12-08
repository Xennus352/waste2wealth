import { writeFile } from 'node:fs/promises';
const queries = { boxes: 'intitle:"wooden box" -coffin -painting -drawing -reliquary -AM -musical filetype:bitmap' };
const results = JSON.parse(await (await import('node:fs/promises')).readFile('/tmp/w2w-expanded-photo-options.json', 'utf8'));
for (const [topic, query] of Object.entries(queries)) {
 const params = new URLSearchParams({action:'query',generator:'search',gsrsearch:query,gsrnamespace:'6',gsrlimit:'15',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'800',format:'json'});
 const res=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{headers:{'User-Agent':'Waste2Wealth-community-preview/1.0'},signal:AbortSignal.timeout(25000)});
 if(!res.ok) throw new Error('Metadata '+res.status);
 const data=await res.json();results[topic]=Object.values(data.query?.pages||{}).map(page=>({title:page.title,...page.imageinfo?.[0]}));
 console.log(topic+': '+results[topic].map((item,index)=>`${index} ${item.title}`).join('\n'));
}
await writeFile('/tmp/w2w-expanded-photo-options.json',JSON.stringify(results,null,2));
