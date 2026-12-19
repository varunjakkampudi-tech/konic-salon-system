import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {istParts,isOpenAt,validateBooking,bookingMessage,whatsappUrl} from '../logic.mjs';
const html=readFileSync('index.html','utf8'),js=readFileSync('app.js','utf8'),css=readFileSync('styles.css','utf8'),nf=readFileSync('404.html','utf8');
test('verified facts kept',()=>{for(const s of ['Adarsh Nagar','534202','90302 21444','229 Google reviews','Ear & Nose Piercing','NFC mobile payments','Wheelchair-accessible'])assert.ok(html.includes(s),s)});
test('unconfirmed claims removed',()=>{for(const s of ['Walk-in','walk-in','sanitised','aggregateRating'])assert.ok(!html.includes(s),s)});
test('service imagery distinct from gallery',()=>{for(const f of ['service-haircut.webp','service-beard.webp','service-facial.webp'])assert.ok(html.includes(f),f);assert.ok(!html.includes('data-full="images/service-'))});
test('fallback/header/rating note',()=>{assert.ok(html.includes('checked 19 Dec 2026'));assert.ok(html.includes('setTimeout(function()'));assert.ok(css.includes('header{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:2rem;padding:.9rem 4vw;background:var(--ivory)'))});
test('actions',()=>{assert.ok(html.includes('tel:+919030221444'));assert.ok(html.includes('wa.me/919030221444'));assert.ok(html.includes('sticky-actions'))});
test('no invented prices',()=>assert.ok(!html.includes('₹')));
test('SEO absolute',()=>{for(const s of ['og:url','twitter:card','theme-color','https://varunjakkampudi-tech.github.io/konic-salon-system/images/salon.webp'])assert.ok(html.includes(s),s)});
test('404 rooted',()=>{assert.ok(nf.includes('/konic-salon-system/styles.css'));assert.ok(nf.includes('href="/konic-salon-system/"'))});
test('no-JS visible + bounded loader',()=>{assert.ok(html.includes('<noscript>'));assert.ok(css.includes('html.js .reveal'));assert.ok(css.includes('loaderHide'))});
test('AA colours',()=>{assert.ok(css.includes('--gold:#7a5a28'));assert.ok(css.includes('--wa:#0f6b34'))});
test('lightbox/menu/map hooks',()=>{for(const s of ['prevBox','nextBox','boxCaption','retryMap','formFallback'])assert.ok(html.includes(s)&&js.includes(s),s);assert.ok(js.includes("e.key === 'Escape'"))});
test('images dimensions/srcset',()=>{assert.ok((html.match(/srcset=/g)||[]).length>=10);assert.ok((html.match(/width=/g)||[]).length>=10)});
// IST = UTC+5:30. 02:30Z = 08:00 IST (opens), 15:30Z = 21:00 IST (closes).
test('open-now IST boundaries',()=>{
  assert.equal(istParts(new Date('2026-12-19T02:29:00Z')).minutes,479);
  assert.equal(isOpenAt(479),false);assert.equal(isOpenAt(480),true);
  assert.equal(isOpenAt(1259),true);assert.equal(isOpenAt(1260),false);
  assert.equal(istParts(new Date('2026-12-19T18:45:00Z')).date,'2026-12-20');});
const now=new Date('2026-12-19T04:30:00Z'); // 10:00 IST 19 Dec
test('booking validation',()=>{
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-18'},now).ok,false); // past IST date
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-19',time:'09:00'},now).ok,false); // past today
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'20:30'},now).ok,true); // last start
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'20:31'},now).ok,false);
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'07:59'},now).ok,false);
  assert.equal(validateBooking({name:'',service:''},now).ok,false);
  assert.equal(validateBooking({name:'A',service:'Haircut',time:'11:00'},now).ok,false); // date required
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20'},now).ok,false); // time required
  assert.equal(validateBooking({name:'A',service:'Haircut'},now).ok,false);
});
test('whatsapp message',()=>{const u=whatsappUrl(bookingMessage({name:'A',service:'Haircut',date:'2026-12-20',time:'11:00'}));
  assert.ok(u.startsWith('https://wa.me/919030221444?text='));assert.ok(decodeURIComponent(u).includes('Please confirm'))});
