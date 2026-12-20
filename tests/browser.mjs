// Browser-level checks: responsive overflow, contrast, form, menu, lightbox.
// Needs Chrome: CHROME_PATH env or a puppeteer-downloaded browser.
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import assert from 'node:assert';
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://x').pathname);
  if(p.startsWith('/konic-salon-system/'))p=p.slice('/konic-salon-system'.length);
  if(p==='/')p='/index.html';
  try{const body=await readFile(join(process.cwd(),p));res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});res.end(body);}
  catch{const body=await readFile('404.html');res.writeHead(404,{'content-type':'text/html'});res.end(body);}});
await new Promise(r=>server.listen(0,r));
const base=`http://127.0.0.1:${server.address().port}/konic-salon-system/`;
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await browser.newPage();
for(const w of [320,360,375,390,640,641,768,820,1024,1025,1280,1344,1440]){
  await page.setViewport({width:w,height:900});
  await page.goto(base,{waitUntil:'networkidle0'});
  const overflow=await page.evaluate(()=>({bad:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,els:[...document.querySelectorAll('*')].map(e=>{const r=e.getBoundingClientRect();return[e.tagName+'.'+String(e.className).slice(0,40),Math.round(r.left),Math.round(r.right),Math.round(r.width),e.scrollWidth,e.clientWidth]}).filter(([,l,r,,sw,cw])=>r>innerWidth+1||l<-1||sw>cw+4).slice(0,25)}));
  assert.equal(overflow.bad,false,`horizontal overflow at ${w}px ${JSON.stringify(overflow)}`);
  // Visual QA: every section present, headings/images not clipped or broken.
  const qa=await page.evaluate(()=>{const secs=['home','services','about','gallery','reviews','request','location','contact'];
    return {missing:secs.filter(id=>!document.getElementById(id)),
      broken:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src),
      clipped:[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.scrollWidth>h.clientWidth+1).map(h=>h.textContent.trim())}});
  assert.deepEqual(qa,{missing:[],broken:[],clipped:[]},`visual QA ${w} ${JSON.stringify(qa)}`);
  console.log('responsive+visual QA ok',w);
}

// Visual regression: nav breakpoint, sticky bar, footer, eyebrow, controls.
for(const w of [390,640,641,768,820,1024,1025,1440]){
  await page.setViewport({width:w,height:900});await page.goto(base,{waitUntil:'networkidle0'});
  await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,30))}scrollTo(0,0)});
  await page.evaluate(async()=>{for(const i of document.images){i.loading='eager';const s=i.currentSrc||i.src;i.closest('picture')?.querySelectorAll('source').forEach(x=>x.remove());i.removeAttribute('srcset');i.removeAttribute('sizes');if(i.naturalWidth===0){await new Promise(r=>{i.onload=i.onerror=r;i.src=s;setTimeout(r,5000);});}i.scrollIntoView({block:'center',inline:'center'});await new Promise(r=>setTimeout(r,100));}scrollTo(0,0);});await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0),{timeout:30000}).catch(()=>{});
  const v=await page.evaluate(()=>{const vis=e=>!!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;
    const cols=getComputedStyle(document.querySelector('.footer-in')).gridTemplateColumns.split(' ').length;
    const ctrls=[...document.querySelectorAll('#menuBtn,.card a,.sticky-actions a,footer a')].filter(vis)
      .map(e=>[e.id||e.textContent.trim().slice(0,20),e.getBoundingClientRect().width,e.getBoundingClientRect().height]);
    return {menu:vis(document.querySelector('#menuBtn')),deskNav:vis(document.querySelector('header nav')),
      sticky:vis(document.querySelector('.sticky-actions')),cols,
      eyebrow:document.querySelector('.hero .eyebrow').textContent.trim(),
      broken:[...document.images].filter(i=>i.naturalWidth===0).map(i=>i.src),
      small:ctrls.filter(([,cw,ch])=>ch<44),
      scrollPadB:parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)||0}});
  assert.equal(v.menu,w<=1400,`menu visibility ${w} ${JSON.stringify(v)}`);
  assert.equal(v.deskNav,w>1400,`desktop nav ${w}`);
  assert.equal(v.sticky,w<=640,`sticky ${w}`);
  assert.equal(v.cols,w<=640?1:w<=1024?2:4,`footer cols ${w} ${v.cols}`);
  assert.ok(!v.eyebrow.endsWith('—'),`eyebrow orphan dash ${w}`);
  assert.deepEqual(v.broken,[],`broken images ${w}`);
  assert.deepEqual(v.small,[],`control height <44 ${w} ${JSON.stringify(v.small)}`);
  if(w<=640)assert.ok(v.scrollPadB>=80,`scroll-padding-bottom ${w} ${v.scrollPadB}`);
  console.log('visual regression ok',w,v.cols+'col footer');
}
// Mobile: sticky hidden while menu open; footer copy clears sticky at page bottom.
await page.setViewport({width:390,height:844});await page.goto(base,{waitUntil:'networkidle0'});
await page.click('#menuBtn');
assert.equal(await page.$eval('.sticky-actions',e=>getComputedStyle(e).display),'none','sticky must hide when menu open');
await page.keyboard.press('Escape');
assert.notEqual(await page.$eval('.sticky-actions',e=>getComputedStyle(e).display),'none');
await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await new Promise(r=>setTimeout(r,300));
const overlap=await page.evaluate(()=>{const c=document.querySelector('.copy').getBoundingClientRect();
  const st=document.querySelector('.sticky-actions').getBoundingClientRect();return {copyBottom:c.bottom,stickyTop:st.top}});
assert.ok(overlap.copyBottom<=overlap.stickyTop+1,`footer/sticky overlap ${JSON.stringify(overlap)}`);
console.log('sticky menu-hide + footer clearance ok',overlap);
// 1344px laptop: header + hero must not wrap awkwardly.
await page.setViewport({width:1344,height:900});await page.goto(base,{waitUntil:'networkidle0'});
const wrap=await page.evaluate(()=>{const oneLine=(el)=>el.getBoundingClientRect().height<=parseFloat(getComputedStyle(el).lineHeight||'20')*1.6+8;
  return {brand:oneLine(document.querySelector('.brand small')),
    nav:[...document.querySelectorAll('header nav a')].every(oneLine),
    headerH:document.querySelector('header').getBoundingClientRect().height,
    eyebrow:document.querySelector('.hero .eyebrow').getBoundingClientRect().height}});
assert.ok(wrap.brand&&wrap.nav&&wrap.headerH<110,`1344 header wrap ${JSON.stringify(wrap)}`);
console.log('1344 header/hero ok',wrap);
// Accessibility structure: lang, landmarks, labels, alt, heading order, skip link.
const a11y=await page.evaluate(()=>{const heads=[...document.querySelectorAll('h1,h2,h3')].map(h=>+h.tagName[1]);
  return {lang:document.documentElement.lang,main:!!document.querySelector('main'),nav:!!document.querySelector('nav[aria-label]'),
    skip:!!document.querySelector('.skip'),h1:document.querySelectorAll('h1').length,
    noAlt:[...document.images].filter(i=>!i.alt.trim()).length,
    unlabelled:[...document.querySelectorAll('#bookForm input,#bookForm select,#bookForm textarea')].filter(e=>!e.closest('label')).length,
    orderOk:heads.every((h,i)=>i===0||h<=heads[i-1]+1),
    privacy:document.body.textContent.includes('does not store your form details'),
    wording:document.body.textContent.includes('Request Appointment Enquiry')}});
assert.deepEqual(a11y,{lang:'en',main:true,nav:true,skip:true,h1:1,noAlt:0,unlabelled:0,orderOk:true,privacy:true,wording:true},JSON.stringify(a11y));
console.log('a11y structure ok');
// Contrast: gold eyebrow + WhatsApp button computed colours meet AA 4.5:1.
const ratios=await page.evaluate(()=>{
  const lum=(rgb)=>{const c=rgb.match(/\d+/g).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const eye=getComputedStyle(document.querySelector('#services .eyebrow'));
  const wa=getComputedStyle(document.querySelector('.btn.wa-solid'));
  return [cr(eye.color,'rgb(250,245,234)'),cr(wa.color,wa.backgroundColor)];});
assert.ok(ratios.every(r=>r>=4.5),`contrast ${ratios}`);console.log('contrast ok',ratios.map(r=>r.toFixed(2)));
// Form: past date rejected, valid enquiry opens WhatsApp (popup stubbed).
await page.setViewport({width:390,height:900});await page.goto(base,{waitUntil:'networkidle0'});
await page.evaluate(()=>{window.__opened=null;window.open=(u)=>{window.__opened=u;return null}});
await page.type('input[name=name]','Test');await page.select('select[name=service]','Haircut');
await page.evaluate(()=>{document.querySelector('input[name=date]').value='2020-01-01';document.querySelector('input[name=time]').value='11:00'});
await page.$eval('#bookForm button[type=submit]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click('#bookForm button[type=submit]');
assert.match(await page.$eval('#formError',e=>e.textContent),/future date/);
const istToday=await page.evaluate(()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date(Date.now()+864e5)));
await page.evaluate((d)=>{document.querySelector('input[name=date]').value=d;document.querySelector('input[name=time]').value='20:30'},istToday);
await page.$eval('#bookForm button[type=submit]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click('#bookForm button[type=submit]');
// popup returned null -> fallback link must appear with enquiry URL
assert.equal(await page.$eval('#formFallback',e=>e.hidden),false);
assert.match(await page.$eval('#fallbackLink',e=>e.href),/wa\.me\/919030221444/);
console.log('form ok (past-date rejected, popup fallback shown)');
// Boundary: 20:31 rejected; missing date/time required.
await page.evaluate((d)=>{document.querySelector('input[name=date]').value=d;document.querySelector('input[name=time]').value='20:31'},istToday);
await page.$eval('#bookForm button[type=submit]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click('#bookForm button[type=submit]');
assert.match(await page.$eval('#formError',e=>e.textContent),/8:30 PM/);
await page.evaluate(()=>{document.querySelector('input[name=date]').value='';document.querySelector('input[name=time]').value=''});
await page.$eval('#bookForm button[type=submit]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page.click('#bookForm button[type=submit]');
assert.match(await page.$eval('#formError',e=>e.textContent),/preferred date/);
assert.match(await page.$eval('#formError',e=>e.textContent),/preferred time/);
console.log('booking boundary/required ok');
// Same-day past time with mocked clock (10:00 IST 19 Dec 2026).
const page2=await browser.newPage();
await page2.evaluateOnNewDocument(()=>{const Real=Date;const fixed=new Real('2026-12-19T04:30:00Z').getTime();class FixedDate extends Real{constructor(...a){super(...(a.length?a:[fixed]))}static now(){return fixed}}window.Date=FixedDate});
await page2.setViewport({width:390,height:900});await page2.goto(base,{waitUntil:'networkidle0'});
await page2.type('input[name=name]','Test');await page2.select('select[name=service]','Haircut');
await page2.evaluate(()=>{document.querySelector('input[name=date]').value='2026-12-19';document.querySelector('input[name=time]').value='09:00'});
await page2.$eval('#bookForm button[type=submit]',e=>e.scrollIntoView({block:'center',behavior:'instant'}));await page2.click('#bookForm button[type=submit]');
assert.match(await page2.$eval('#formError',e=>e.textContent),/has passed today/);
await page2.close();console.log('same-day past ok');
// Map timeout -> error + retry (maps requests hung via interception).
await page.setRequestInterception(true);
const hang=(req)=>{if(req.url().includes('google.com/maps'))return;req.continue().catch(()=>{})};
page.on('request',hang);
await page.goto(base,{waitUntil:'load'});
await page.click('#loadMap');
await page.waitForFunction(()=>!document.querySelector('#mapError').hidden,{timeout:12000});
await page.click('#retryMap');
await page.waitForFunction(()=>!document.querySelector('#mapError').hidden,{timeout:12000});
page.off('request',hang);await page.setRequestInterception(false);
assert.match(await page.$eval('#mapError',e=>e.textContent),/taking longer than usual/);console.log('map timeout/retry ok');
// Module-failure reveal fallback: block app.js, content must reveal by timeout.
await page.setRequestInterception(true);
const block=(req)=>{if(req.url().endsWith('/app.js'))req.abort().catch(()=>{});else req.continue().catch(()=>{})};
page.on('request',block);
await page.goto(base,{waitUntil:'load'});
await page.waitForFunction(()=>document.querySelector('.reveal').classList.contains('in'),{timeout:5000});
page.off('request',block);await page.setRequestInterception(false);
console.log('module-failure reveal ok');
// Mobile menu Escape + focus return.
await page.goto(base,{waitUntil:'networkidle0'});await page.click('#menuBtn');assert.equal(await page.$eval('#mobileNav',e=>e.classList.contains('open')),true);
await page.keyboard.press('Escape');
assert.equal(await page.$eval('#mobileNav',e=>e.classList.contains('open')),false);
assert.equal(await page.evaluate(()=>document.activeElement.id),'menuBtn');
const mb=await page.evaluate(()=>{const r=document.querySelector('#menuBtn').getBoundingClientRect();return[r.width,r.height]});
assert.ok(mb[0]>=44&&mb[1]>=44,`menu hit area ${mb}`);
await page.click('#menuBtn');
const navH=await page.evaluate(()=>Math.min(...[...document.querySelectorAll('#mobileNav a')].map(a=>a.getBoundingClientRect().height)));
assert.ok(navH>=44,`mobile nav hit area ${navH}`);await page.keyboard.press('Escape');
console.log('menu ok, hit areas >=44');
// Lightbox caption/prev-next/backdrop/focus return.
await page.evaluate(()=>document.querySelector('.gallery button').scrollIntoView());
await page.click('.gallery button');
assert.equal(await page.$eval('#lightbox',e=>e.open),true);
assert.match(await page.$eval('#boxCaption',e=>e.textContent),/1 of 5/);
await page.click('#nextBox');assert.match(await page.$eval('#boxCaption',e=>e.textContent),/2 of 5/);
await page.keyboard.press('ArrowLeft');assert.match(await page.$eval('#boxCaption',e=>e.textContent),/1 of 5/);
const lb=await page.evaluate(()=>['closeBox','prevBox','nextBox'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return[r.width,r.height]}));
assert.ok(lb.every(([w,h])=>w>=44&&h>=44),`lightbox hit areas ${JSON.stringify(lb)}`);
await page.mouse.click(5,5); // backdrop
assert.equal(await page.$eval('#lightbox',e=>e.open),false);
console.log('lightbox ok');

// Accessibility reflow: 200% zoom equivalent (1280px at 200% = 640 CSS px,
// rendered at deviceScaleFactor 2) plus WCAG 1.4.12 text-spacing overrides.
// This is automated emulation, not a physical-device or screen-reader pass.
await page.setViewport({width:640,height:900,deviceScaleFactor:2});
await page.goto(base,{waitUntil:'networkidle0'});
const zoomAudit=await page.evaluate(()=>({
  overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
  clipped:[...document.querySelectorAll('h1,h2,h3')].filter(h=>h.scrollWidth>h.clientWidth+1).map(h=>h.textContent.trim())}));
assert.deepEqual(zoomAudit,{overflow:false,clipped:[]},`200% zoom reflow ${JSON.stringify(zoomAudit)}`);
await page.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
await new Promise(r=>setTimeout(r,150));
const spacingAudit=await page.evaluate(()=>({
  overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1,
  clippedText:[...document.querySelectorAll('h1,h2,h3,.btn,.card-link,summary')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.trim().slice(0,60))}));
assert.deepEqual(spacingAudit,{overflow:false,clippedText:[]},`text spacing ${JSON.stringify(spacingAudit)}`);
console.log('200% zoom + text-spacing reflow ok');

// Keyboard-only audit: skip link focus, menu, FAQ disclosure and gallery
// open/arrow/Escape with focus return. Automated keyboard events only;
// human assistive-technology verification remains pending in docs.
await page.setViewport({width:390,height:900,deviceScaleFactor:1});
await page.goto(base,{waitUntil:'networkidle0'});
await page.keyboard.press('Tab');
assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('skip')),true,'first Tab reaches skip link');
await page.evaluate(()=>document.querySelector('#menuBtn').focus());
await page.keyboard.press('Enter');
assert.equal(await page.$eval('#mobileNav',e=>e.classList.contains('open')),true,'Enter opens menu');
await page.keyboard.press('Escape');
assert.equal(await page.evaluate(()=>document.activeElement.id),'menuBtn','Escape returns menu focus');
await page.evaluate(()=>document.querySelector('.faq-grid summary').focus());
const faqBefore=await page.$eval('.faq-grid details',e=>e.open);
await page.keyboard.press('Enter');
assert.notEqual(await page.$eval('.faq-grid details',e=>e.open),faqBefore,'Enter toggles FAQ');
await page.evaluate(()=>{const b=document.querySelectorAll('.gallery button')[1];b.scrollIntoView({block:'center'});b.focus()});
await page.keyboard.press('Enter');
assert.equal(await page.$eval('#lightbox',e=>e.open),true,'Enter opens gallery');
assert.match(await page.$eval('#boxCaption',e=>e.textContent),/Women's blow-dry styling \(2 of 5\)/);
assert.equal(await page.$eval('#boxImg',e=>new URL(e.src).pathname.endsWith('/images/reception.webp')),true);
await page.keyboard.press('ArrowRight');
assert.match(await page.$eval('#boxCaption',e=>e.textContent),/Smooth hair finish \(3 of 5\)/);
await page.keyboard.press('Escape');
assert.equal(await page.$eval('#lightbox',e=>e.open),false,'Escape closes gallery');
assert.equal(await page.evaluate(()=>document.activeElement.dataset.full),'images/reception.webp','gallery focus returns to opener');
console.log('keyboard audit ok');

// Nested 404 keeps styles/home rooted.
const res=await page.goto(base+'deep/nested/page',{waitUntil:'load'});
assert.equal(res.status(),404);
assert.match(await page.$eval('a.btn.gold',e=>e.getAttribute('href')),/^\/konic-salon-system\/$/);
console.log('404 ok');
await browser.close();server.close();console.log('BROWSER TESTS PASS');
