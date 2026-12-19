import test from 'node:test';import assert from 'node:assert';import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8'),js=readFileSync('app.js','utf8'),css=readFileSync('styles.css','utf8');
test('verified facts',()=>{for(const s of ['Adarsh Nagar','534202','90302 21444','229 Google reviews'])assert.ok(html.includes(s),s)});
test('actions',()=>{assert.ok(html.includes('tel:+919030221444'));assert.ok(html.includes('wa.me/919030221444'));assert.ok(html.includes('sticky-actions'))});
test('no invented prices',()=>assert.ok(!html.includes('₹')));
test('form to whatsapp',()=>assert.ok(js.includes("wa.me/919030221444?text=")));
test('responsive',()=>{assert.ok(css.includes('@media(max-width:640px)'));assert.ok(css.includes('@media(max-width:1024px)'))});
test('accessibility basics',()=>{assert.ok(html.includes('Skip to content'));assert.ok(html.includes('aria-label'))});
