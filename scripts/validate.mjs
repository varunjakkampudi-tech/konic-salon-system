import {readFileSync,existsSync,statSync} from 'node:fs';
const html=readFileSync('index.html','utf8');let fail=0;
const need=['KONIC UNISEX SALOON','tel:+919030221444','wa.me/919030221444','maps.app.goo.gl/LnNCzL6HJsqc2mqq9','4.9','229','8 AM','Ear & Nose Piercing'];
for(const s of need)if(!html.includes(s)){console.error('missing',s);fail=1}
for(const f of ['styles.css','app.js','404.html','robots.txt','sitemap.xml','manifest.webmanifest','favicon.svg','images/salon.webp','images/haircut.webp','images/beard.webp','images/facial.webp','images/reception.webp','images/welcome.webp','images/lounge.webp','images/wash.webp','images/products.webp'])
 if(!existsSync(f)){console.error('missing file',f);fail=1}
if(/₹|\bprice\b/i.test(html)){console.error('price wording found');fail=1}
console.log(fail?'VALIDATE FAIL':'VALIDATE PASS');process.exit(fail);
