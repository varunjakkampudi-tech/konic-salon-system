import { istParts, openStatusText, validateBooking, bookingMessage, whatsappUrl } from './logic.mjs';
const $ = (s) => document.querySelector(s);

// Loader: bounded — hide on DOM ready, never wait for full load.
const hideLoader = () => $('#loader')?.classList.add('done');
setTimeout(hideLoader, 120);
window.addEventListener('load', hideLoader);

$('#year').textContent = new Date().getFullYear();

// Mobile menu with Escape + focus return.
const menu = $('#menuBtn'), mnav = $('#mobileNav');
function setMenu(open, focusBack = false) {
  mnav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (focusBack) menu.focus();
}
menu.addEventListener('click', () => setMenu(!mnav.classList.contains('open')));
mnav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mnav.classList.contains('open')) setMenu(false, true);
});

// Open-now status in salon time (Asia/Kolkata), whatever the visitor's zone.
function refreshStatus() {
  const t = openStatusText();
  ['#openStatus', '#openStatus2'].forEach((s) => { const e = $(s); if (e) e.textContent = t; });
}
refreshStatus(); setInterval(refreshStatus, 60000);

// Reveal on scroll; content is visible by default without JS (see CSS .js gate).
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px 12% 0px' });
  document.querySelectorAll('.reveal').forEach((e) => io.observe(e));
} else {
  document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
}

// Gallery lightbox: caption, prev/next, arrows, backdrop close, focus return.
const box = $('#lightbox'), boxImg = $('#boxImg'), caption = $('#boxCaption');
const thumbs = [...document.querySelectorAll('.gallery button')];
let current = 0, opener = null;
function show(i) {
  current = (i + thumbs.length) % thumbs.length;
  const b = thumbs[current];
  boxImg.src = b.dataset.full;
  boxImg.alt = b.querySelector('img')?.alt || b.dataset.caption || '';
  caption.textContent = `${b.dataset.caption || ''} (${current + 1} of ${thumbs.length})`;
}
thumbs.forEach((b, i) => b.addEventListener('click', () => {
  opener = b; show(i); box.showModal(); $('#closeBox').focus();
}));
$('#prevBox').addEventListener('click', () => show(current - 1));
$('#nextBox').addEventListener('click', () => show(current + 1));
$('#closeBox').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
box.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});
box.addEventListener('close', () => { opener?.focus(); });

// Map facade with failure detection + retry.
function loadMap() {
  const slot = $('#mapSlot'), err = $('#mapError'), status = $('#mapStatus');
  err.hidden = true; if (status) status.hidden = false;
  slot.innerHTML = '';
  const frame = document.createElement('iframe');
  frame.title = 'KONIC Unisex Saloon map';
  frame.loading = 'lazy';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.google.com/maps?q=KONIC+UNISEX+SALOON+Adarsh+Nagar+Bhimavaram+534202&output=embed';
  let settled = false;
  const fail = () => { if (!settled) { settled = true; slot.innerHTML = ''; if (status) status.hidden = true; err.hidden = false; $('#retryMap').focus(); } };
  frame.addEventListener('load', () => { settled = true; if (status) status.hidden = true; });
  frame.addEventListener('error', fail);
  setTimeout(() => { if (!settled) fail(); }, 8000);
  slot.appendChild(frame);
  $('#loadMap')?.remove();
}
$('#loadMap')?.addEventListener('click', loadMap);
$('#retryMap')?.addEventListener('click', loadMap);

// Booking enquiry -> WhatsApp, with IST validation and popup-blocked fallback.
const form = $('#bookForm');
form.elements.date.min = istParts().date;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const { ok, errors } = validateBooking(data);
  ['name', 'service', 'date', 'time'].forEach((f) =>
    form.elements[f].toggleAttribute('aria-invalid', Boolean(errors[f])));
  const errBox = $('#formError'), status = $('#formStatus'), fallback = $('#formFallback');
  if (!ok) {
    errBox.textContent = Object.values(errors).join(' ');
    status.textContent = ''; fallback.hidden = true;
    const first = Object.keys(errors)[0];
    form.elements[first]?.focus();
    return;
  }
  errBox.textContent = '';
  const url = whatsappUrl(bookingMessage(data));
  const win = window.open(url, '_blank');
  if (win) win.opener = null;
  if (!win) {
    $('#fallbackLink').href = url;
    fallback.hidden = false;
    status.textContent = '';
    $('#fallbackLink').focus();
  } else {
    fallback.hidden = true;
    status.textContent = 'WhatsApp opened with your enquiry. It is not confirmed until the salon replies.';
  }
});

// Active nav link follows the section in view; menu closes if resized to desktop.
const navLinks = [...document.querySelectorAll('header nav a')];
if ('IntersectionObserver' in window && navLinks.length) {
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
  }), { rootMargin: '-40% 0px -55% 0px' });
  ['home', 'services', 'gallery', 'about', 'reviews', 'location'].forEach((id) => {
    const s = document.getElementById(id); if (s) spy.observe(s);
  });
}
window.addEventListener('resize', () => {
  if (window.innerWidth > 1240 && mnav.classList.contains('open')) setMenu(false);
});

// Cache static files for repeat visits; registration failures never block the page.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  });
}
