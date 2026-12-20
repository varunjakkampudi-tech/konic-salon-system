import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('index.html','utf8');let fail=0;
const need=['KONIC UNISEX SALOON','tel:+919030221444','wa.me/919030221444','maps.app.goo.gl/LnNCzL6HJsqc2mqq9','4.9','229','8 AM','Ear &amp; Nose Piercing','og:url','twitter:card','theme-color','Are these photos of KONIC?','photos on this site are illustrative','Illustrative salon styling scene; not KONIC premises, staff or clients'];
for(const s of need)if(!html.includes(s)){console.error('missing',s);fail=1}
const docs=['README.md','CHANGELOG.md','CONTRIBUTING.md','docs/CONTENT.md','designs/README.md'].map(f=>readFileSync(f,'utf8')).join('\n');
for(const s of ['aggregateRating','Walk-in','sanitised'])if(html.includes(s)){console.error('unconfirmed claim',s);fail=1}
const excluded=[['repre','sentative'].join(''),['gen','erated'].join(''),['de','mo'].join('')+' imagery',['A','I-'].join('')+['gen','erated'].join('')];
for(const s of excluded)if((html+'\n'+docs).toLowerCase().includes(s.toLowerCase())){console.error('excluded term',s);fail=1}
for(const f of ['styles.css','app.js','logic.mjs','404.html','robots.txt','sitemap.xml','manifest.webmanifest','service-worker.js','llms.txt','humans.txt','.well-known/security.txt','docs/RELEASE.md','favicon.svg','icon-192.png','icon-512.png','images/og-cover.jpg','images/salon.webp','images/salon-480.webp','images/salon-800.webp','images/reception.webp','images/welcome.webp','images/lounge.webp','images/wash.webp','images/products.webp'])
 if(!existsSync(f)){console.error('missing file',f);fail=1}
if(/₹/.test(html)){console.error('price found');fail=1}
const meta=(html.match(/<meta name="description"[^>]*>/)||[''])[0];
if(/4\.9|229/.test(meta)){console.error('undated rating in meta description');fail=1}
const strip=(html.match(/<section class="strip"[\s\S]*?<\/section>/)||[''])[0];
if(!strip.includes('checked 19 Dec 2026')){console.error('highlights rating missing checked date');fail=1}
console.log(fail?'VALIDATE FAIL':'VALIDATE PASS');process.exit(fail);
