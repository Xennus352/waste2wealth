import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const topics = [
  ['basket', 'Wicker basket - Slovakia (3).jpg'],
  ['planter', 'Hanging planter (33951997031).jpg'],
  ['bookshelf', 'A small bookshelf.jpg'],
  ['pencil', 'Pen and pencil holder.jpg'],
  ['vase', 'Flowers in the Bottle.jpg'],
  ['tire', 'Plants grown using tyres as pot.jpg'],
  ['notebook', 'Tabel day 1 (Unsplash).jpg'],
  ['stand', 'Music stand wooden.jpg'],
  ['tote', 'Cebu Tote Bag.jpg'],
  ['lamp', 'Decorative Bottle Lamp.jpg'],
];
const chosen = process.argv[2] ? topics.filter(([key]) => key === process.argv[2]) : topics;
const headers = { 'User-Agent': 'Waste2Wealth-local-preview/1.0' };
const params = new URLSearchParams({ action: 'query', titles: chosen.map(([, title]) => `File:${title}`).join('|'), prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', format: 'json' });
const response = await fetch('https://commons.wikimedia.org/w/api.php?' + params, { headers, signal: AbortSignal.timeout(30000) });
if (!response.ok) throw new Error(`Image metadata ${response.status}`);
const data = await response.json();
const pages = Object.values(data.query.pages);
const directory = 'public/community'; await mkdir(directory, { recursive: true });
const strip = value => (value || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&');
const manifest = process.argv[2] ? (JSON.parse(await readFile('public/community/credits.json', 'utf8'))).filter(item => item.key !== process.argv[2]) : [];
for (const [key, title] of chosen) {
  const page = pages.find(item => item.title === 'File:' + title); const info = page?.imageinfo?.[0];
  if (!info) throw new Error('Missing photo metadata: ' + title);
  const license = strip(info.extmetadata.LicenseShortName?.value);
  if (!/CC0|CC BY|Public domain/.test(license)) throw new Error('Unsupported license: ' + title);
  const res = await fetch(info.thumburl || info.url, { headers, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`Photo ${title}: ${res.status}`);
  const bytes = await res.arrayBuffer();
  await sharp(bytes).rotate().resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${directory}/${key}.webp`);
  manifest.push({ key, path: `/community/${key}.webp`, title, author: strip(info.extmetadata.Artist?.value || info.extmetadata.Credit?.value), source: info.descriptionurl, license, licenseUrl: info.extmetadata.LicenseUrl?.value || 'https://creativecommons.org/publicdomain/zero/1.0/', usage: 'Topic reference imagery for fictional community preview records.', changes: 'Resized and converted to WebP; no content changes.' });
  console.log(key + ': saved');
}
await writeFile(`${directory}/credits.json`, JSON.stringify(manifest, null, 2));
console.log('10 local, attributed community images ready.');
