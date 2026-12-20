import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
import {istParts,isOpenAt,validateBooking,bookingMessage,whatsappUrl} from '../logic.mjs';
const html=readFileSync('index.html','utf8'),js=readFileSync('app.js','utf8'),css=readFileSync('styles.css','utf8'),nf=readFileSync('404.html','utf8'),content=readFileSync('docs/CONTENT.md','utf8'),seo=readFileSync('docs/SEO.md','utf8'),sitemap=readFileSync('sitemap.xml','utf8');
test('verified facts kept',()=>{for(const s of ['Adarsh Nagar','534202','90302 21444','229 Google reviews','Ear &amp; Nose Piercing','NFC mobile payments','Wheelchair-accessible'])assert.ok(html.includes(s),s)});
test('unconfirmed claims removed',()=>{for(const s of ['Walk-in','walk-in','sanitised','aggregateRating'])assert.ok(!html.includes(s),s)});
test('service photos distinct from gallery',()=>{for(const f of ['service-haircut.webp','service-beard.webp','service-facial.webp'])assert.ok(html.includes(f),f);assert.ok(!html.includes('data-full="images/service-'))});
test('fallback/header/rating note',()=>{assert.ok(html.includes('checked 19 Dec 2026'));assert.ok(html.includes('setTimeout(function()'));assert.ok(css.includes('header{position:sticky;top:0;z-index:50;background:var(--ink)'))});
test('actions',()=>{assert.ok(html.includes('tel:+919030221444'));assert.ok(html.includes('wa.me/919030221444'));assert.ok(html.includes('sticky-actions'))});
test('no invented prices',()=>assert.ok(!html.includes('₹')));
test('SEO absolute',()=>{for(const s of ['og:url','twitter:card','theme-color','https://varunjakkampudi-tech.github.io/konic-salon-system/images/og-cover.jpg?v=1.4.12'])assert.ok(html.includes(s),s)});
test('404 rooted',()=>{assert.ok(nf.includes('/konic-salon-system/styles.css'));assert.ok(nf.includes('href="/konic-salon-system/"'))});
test('no-JS visible + bounded loader',()=>{assert.ok(html.includes('<noscript>'));assert.ok(css.includes('html.js .reveal'));assert.ok(css.includes('loaderHide'))});
test('AA colours',()=>{assert.ok(css.includes('--gold:#7a5a28'));assert.ok(css.includes('--wa:#0f6b34'))});
test('lightbox/menu/map hooks',()=>{for(const s of ['prevBox','nextBox','boxCaption','retryMap','formFallback'])assert.ok(html.includes(s)&&js.includes(s),s);assert.ok(js.includes("e.key === 'Escape'"));assert.ok(js.includes("window.open(url, '_blank')"));assert.ok(js.includes('win.opener = null'));assert.ok(!js.includes("window.open(url, '_blank', 'noopener')"))});
test('images dimensions/srcset',()=>{assert.ok((html.match(/srcset=/g)||[]).length>=10);assert.ok((html.match(/width=/g)||[]).length>=10)});
// IST = UTC+5:30. 02:30Z = 08:00 IST (opens), 15:30Z = 21:00 IST (closes).
test('open-now IST boundaries',()=>{
  assert.equal(istParts(new Date('2026-12-20T02:29:00Z')).minutes,479);
  assert.equal(isOpenAt(479),false);assert.equal(isOpenAt(480),true);
  assert.equal(isOpenAt(1259),true);assert.equal(isOpenAt(1260),false);
  assert.equal(istParts(new Date('2026-12-19T18:45:00Z')).date,'2026-12-20');});
const now=new Date('2026-12-20T04:30:00Z'); // 10:00 IST 20 Dec
test('booking validation',()=>{
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-18'},now).ok,false); // past IST date
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'09:00'},now).ok,false); // past today
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'20:30'},now).ok,true); // last start
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'20:31'},now).ok,false);
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20',time:'07:59'},now).ok,false);
  assert.equal(validateBooking({name:'',service:''},now).ok,false);
  assert.equal(validateBooking({name:'A',service:'Haircut',time:'11:00'},now).ok,false); // date required
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-12-20'},now).ok,false); // time required
  assert.equal(validateBooking({name:'A',service:'Haircut'},now).ok,false);
  assert.equal(validateBooking({name:'A',service:'Haircut',date:'2026-02-30',time:'11:00'},now).ok,false); // invalid calendar date
});
test('whatsapp message',()=>{const u=whatsappUrl(bookingMessage({name:'A',service:'Haircut',date:'2026-12-20',time:'11:00'}));
  assert.ok(u.startsWith('https://wa.me/919030221444?text='));assert.ok(decodeURIComponent(u).includes('request an appointment enquiry')&&decodeURIComponent(u).includes('available'))});

test('locality consistent Adarsh Nagar',()=>{for(const s of ['<title>KONIC Unisex Saloon, Adarsh Nagar, Bhimavaram','ADARSH NAGAR, BHIMAVARAM','Adarsh Nagar, Bhimavaram 534202'])assert.ok(html.includes(s),s);assert.ok(!html.includes('Saloon, Bhimavaram —'))});
test('rating date SEO + maintenance docs',()=>{assert.ok(html.includes('"dateModified":"2026-12-20"'));assert.ok(sitemap.includes('<lastmod>2026-12-20</lastmod>'));assert.ok(content.includes('Rating maintenance'));assert.ok(content.includes('aggregateRating'))});
test('no undated rating in meta/highlights',()=>{const meta=html.match(/<meta name="description"[^>]*>/)[0];assert.ok(!/4\.9|229/.test(meta),meta);const strip=html.match(/<section class="strip"[\s\S]*?<\/section>/)[0];assert.ok(strip.includes('229 reviews · checked 19 Dec 2026'),strip)});
test('search console + domain crawl plan',()=>{for(const s of ['Search Console','sitemap','Custom domain','Enforce HTTPS','Change of Address'])assert.ok(seo.includes(s),s)});
test('approval is an explicit owner release gate',()=>{const normalized=content.replace(/\s+/g,' ');assert.ok(normalized.includes('client approval is pending'));assert.ok(normalized.includes('Release gate:'));assert.ok(normalized.includes('cannot be resolved by code or CI'));assert.ok(!normalized.includes('supplied by the owner'))});
test('hit areas 44 + single reduced motion',()=>{for(const s of ['#menuBtn{display:none','min-width:44px;min-height:44px','#mobileNav a{display:flex;align-items:center;min-height:44px'])assert.ok(css.includes(s),s);assert.equal((css.match(/prefers-reduced-motion/g)||[]).length,1);assert.equal((css.match(/:root\{/g)||[]).length,1)});
test('map 8s taking-longer wording',()=>{assert.ok(js.includes('}, 8000);'));assert.ok(html.includes('Map is taking longer than usual'));assert.ok(html.includes('id="mapStatus"'))});
test('request appointment enquiry wording everywhere',()=>{
  for(const s of ['Request Appointment Enquiry','Request Haircut Enquiry','Request Beard Enquiry','Request Facial Enquiry','Request Appointment Enquiry'])assert.ok(html.includes(s),s);
  assert.ok(!/>Book |Book Appointment|book a haircut|book beard|book a facial|How do I book/.test(html));
  assert.ok(!html.includes('href="#book"'));assert.ok(html.includes('id="request"'));});
test('privacy notice beside form',()=>{
  for(const s of ['does not store your form details','shared with the salon through WhatsApp','Meta privacy terms'])assert.ok(html.includes(s),s);
  assert.ok(html.indexOf('class="privacy"')<html.indexOf('id="bookForm"'));});
test('version + repo description + production wording docs',()=>{
  const pkg=JSON.parse(readFileSync('package.json','utf8'));assert.equal(pkg.version,'1.4.12');
  assert.ok(pkg.description.includes('WhatsApp appointment enquiries'));
  assert.ok(content.includes('## Salon photography'));
  assert.ok(html.includes('Are these photos of KONIC?'));
  assert.ok(html.includes('photos on this site are illustrative and may not show the KONIC premises, staff or clients'));
  assert.ok(content.includes('photography is illustrative'));
  assert.ok(readFileSync('README.md','utf8').includes('![Illustrative salon styling scene in the charcoal and gold theme; not KONIC premises, staff or clients](images/salon.webp)'));assert.ok(html.includes('property="og:image:alt" content="Illustrative salon styling scene; not KONIC premises, staff or clients"'));assert.ok(html.includes('name="twitter:image:alt" content="Illustrative salon styling scene; not KONIC premises, staff or clients"'));const changelog=readFileSync('CHANGELOG.md','utf8');assert.ok(changelog.includes('README and social-image alt text'));assert.ok(!changelog.includes('structured data; alt text'));const release=readFileSync('docs/RELEASE.md','utf8');for(const s of ['v1.4.12','6da0c19','CI | Run #285','Pages deployment #21','salon-owner approval','human screen-reader'])assert.ok(release.includes(s),s);assert.ok(js.includes("navigator.serviceWorker.register('service-worker.js')"));const sw=readFileSync('service-worker.js','utf8');for(const s of ['konic-static-v1.4.12','cache.addAll(STATIC_FILES)',"request.mode === 'navigate'",'caches.delete(key)'])assert.ok(sw.includes(s),s);const llms=readFileSync('llms.txt','utf8');for(const s of ['KONIC UNISEX SALOON','+91 90302 21444','not confirmed until the salon replies','photos are illustrative'])assert.ok(llms.includes(s),s);const humans=readFileSync('humans.txt','utf8');assert.ok(humans.includes('KONIC Unisex Saloon website contributors'));const security=readFileSync('.well-known/security.txt','utf8');for(const s of ['Contact: https://github.com/','Expires: 2027-06-20T00:00:00Z','Canonical: https://varunjakkampudi-tech.github.io/konic-salon-system/.well-known/security.txt'])assert.ok(security.includes(s),s);
  assert.ok(html.includes('Can I enquire about more than one service?'));
  const productionText=[html,content,readFileSync('README.md','utf8'),readFileSync('designs/README.md','utf8'),readFileSync('CHANGELOG.md','utf8')].join('\n').toLowerCase();
  for(const s of [['repre','sentative'],['gen','erated'],['de','mo imagery'],['a','i-','gen','erated']].map(parts=>parts.join('')))assert.ok(!productionText.includes(s),s);
  const lhDoc=readFileSync('docs/LIGHTHOUSE.md','utf8');assert.ok(lhDoc.includes('Performance >=95 (error)'));assert.ok(lhDoc.includes('SEO >=95 (warn)'));const readme=readFileSync('README.md','utf8');for(const s of ['Premium static website','one-tap','from anywhere on the page','enquiries everywhere','Fast and installable','Accessible by gate','loads fast on mid-range phones','costs nothing to host'])assert.ok(!readme.includes(s),s)});
test('1344 header/hero no-wrap rules',()=>{
  assert.ok(css.includes('@media(max-width:1400px)'));assert.ok(css.includes('flex-wrap:nowrap'));
  assert.ok(css.includes('.brand{display:flex;align-items:center;gap:.8rem;text-decoration:none;flex:0 0 auto}'));});

test('no broad overflow clip; element fixes instead',()=>{
  assert.ok(!css.includes('overflow-x:clip'));assert.ok(!css.includes('*{max-width:100vw'));
  assert.ok(css.includes('.hero>*,.split>*,.cards>*,.gallery>*,.strip-in>*,footer .footer-in>*,.booking-grid>*{min-width:0}'));
  assert.ok(css.includes('grid-template-columns:minmax(0,1fr)'));});
test('pages deploy gated on verify job',()=>{
  const pages=readFileSync('.github/workflows/pages.yml','utf8');
  assert.ok(pages.includes('verify:'));assert.ok(pages.includes('needs: verify'));
  assert.ok(pages.includes('npm run test:browser'));assert.ok(pages.includes('npm run test:screenshots'));});
test('CI screenshot + lighthouse jobs',()=>{
  const ci=readFileSync('.github/workflows/ci.yml','utf8');
  for(const s of ['test:screenshots','screenshot-actuals','lighthouse:','@lhci/cli','lighthouse-report'])assert.ok(ci.includes(s),s);
  const lh=JSON.parse(readFileSync('lighthouserc.json','utf8'));
  assert.equal(lh.ci.assert.assertions['categories:accessibility'][1].minScore,0.95);
  const shots=readFileSync('tests/screenshots.mjs','utf8');
  for(const s of ['320, 390, 768, 1024, 1440','menu-390','lightbox-390','form-error-390','services-1440','diffRatio'])assert.ok(shots.includes(s),s);});

test('performance guards: hero preload, lazy below fold, fast loader',()=>{
  assert.ok(html.includes('rel="preload" as="image"'));
  assert.ok(!html.includes('loading="eager"'));
  assert.ok((html.match(/loading="lazy"/g)||[]).length>=10);
  assert.ok(css.includes('loaderHide .3s ease .35s'));
  assert.ok(!html.includes('hero-copy reveal') && !html.includes('hero-media reveal'));
});

test('salon layout + verified facts only',()=>{
  for(const s of ['topbar','hero-chip','hero-quote','hero-visit','strip-in','why-badge','gallery-visit','visit-actions','booking-grid','rating-card','map-card','sticky-actions'])assert.ok(html.includes(s),s);
  assert.equal((html.match(/class="card reveal"/g)||[]).length,5);
  assert.equal((html.match(/data-full=/g)||[]).length,5);
  for(const s of ['98765','Juvvalapalem','Mavullamma','1,200','8+','Years of','Sai Varma','Priya Reddy','Next Slot','4:30 PM','10:00 AM','₹','real clients'])assert.ok(!html.includes(s),s);
  assert.ok(html.includes('8:00 AM – 9:00 PM'));assert.ok(html.includes('+91 90302 21444'));
  assert.ok(css.includes('border-radius:300px 18px 18px 18px'));});


test('gallery thumbnail, full image, caption and alt describe the same scene',()=>{
  const expected={
    salon:"Men's haircut and blow-dry",
    reception:"Women's blow-dry styling",
    wash:'Smooth hair finish',
    lounge:'Ear piercing',
    products:'Salon hair-care products'};
  const buttons=[...html.matchAll(/<button data-full="images\/([a-z]+)\.webp" data-caption="([^"]+)" aria-label="Enlarge photo: ([^"]+)"><img[^>]+src="images\/([a-z]+)-480\.webp" srcset="images\/([a-z]+)-480\.webp 480w, images\/([a-z]+)\.webp 800w"[^>]+alt="([^"]+)"><span>([^<]+)<\/span><\/button>/g)];
  assert.equal(buttons.length,5);
  for(const [,base,caption,label,thumb,srcsetThumb,srcsetFull,alt,visible] of buttons){
    assert.equal(caption,expected[base],base);
    assert.equal(label,caption,base);
    assert.deepEqual([thumb,srcsetThumb,srcsetFull],[base,base,base],base);
    assert.ok(alt.toLowerCase().includes(caption.toLowerCase().replace(' finish','').replace(' styling','')),`${base} alt: ${alt}`);
    assert.ok(visible.length>2,base);
  }
  assert.ok(!html.includes('Styling stations and mirrors'));
  assert.ok(!html.includes('Products and equipment'));
});

test('gallery and welcome image variants are square derivatives of the full scene',()=>{
  const webpSize=(path)=>{
    const b=readFileSync(path);
    assert.equal(b.toString('ascii',0,4),'RIFF',path);
    assert.equal(b.toString('ascii',8,12),'WEBP',path);
    // VP8 lossy frame header: 14-bit width/height after the 3-byte frame tag + start code.
    return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];
  };
  for(const base of ['salon','reception','wash','lounge','products','welcome']){
    assert.deepEqual(webpSize(`images/${base}.webp`),[800,800],base);
    assert.deepEqual(webpSize(`images/${base}-800.webp`),[800,800],`${base}-800`);
    assert.deepEqual(webpSize(`images/${base}-480.webp`),[480,480],`${base}-480`);
  }
});

test('accessibility audit records zoom, text spacing, keyboard and human pending gate',()=>{
  const a11y=readFileSync('docs/ACCESSIBILITY.md','utf8').replace(/\s+/g,' ');
  for(const phrase of ['200% zoom','WCAG 1.4.12 text-spacing','keyboard-only','not** a human screen-reader sign-off','NVDA','VoiceOver','physical device','first invalid field'])
    assert.ok(a11y.includes(phrase),phrase);
  const browser=readFileSync('tests/browser.mjs','utf8');
  for(const phrase of ['deviceScaleFactor:2','letter-spacing:.12em','word-spacing:.16em','keyboard audit ok'])
    assert.ok(browser.includes(phrase),phrase);
});
