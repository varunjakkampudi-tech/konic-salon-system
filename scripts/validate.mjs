import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync('index.html','utf8');let fail=0;
const need=['KONIC UNISEX SALOON','tel:+919030221444','wa.me/919030221444','maps.app.goo.gl/LnNCzL6HJsqc2mqq9','4.9','229','8 AM','Ear & Nose Piercing','og:url','twitter:card','theme-color'];
for(const s of need)if(!html.includes(s)){console.error('missing',s);fail=1}
for(const s of ['aggregateRating','Walk-in','sanitised'])if(html.includes(s)){console.error('unconfirmed claim',s);fail=1}
for(const f of ['styles.css','app.js','logic.mjs','404.html','robots.txt','sitemap.xml','manifest.webmanifest','favicon.svg','icon-192.png','icon-512.png','images/salon.webp','images/salon-480.webp','images/salon-800.webp','images/reception.webp','images/welcome.webp','images/lounge.webp','images/wash.webp','images/products.webp'])
 if(!existsSync(f)){console.error('missing file',f);fail=1}
if(/₹/.test(html)){console.error('price found');fail=1}
console.log(fail?'VALIDATE FAIL':'VALIDATE PASS');process.exit(fail);
