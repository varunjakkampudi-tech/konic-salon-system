# KONIC Unisex Saloon — Bhimavaram

> **Look sharp. Feel confident.**
> Static website for **KONIC UNISEX SALOON**, Adarsh Nagar, Bhimavaram —
> haircut, beard styling, facials and ear & nose piercing, with call links,
> WhatsApp appointment enquiries and directions.

[![CI](https://github.com/varunjakkampudi-tech/konic-salon-system/actions/workflows/ci.yml/badge.svg)](https://github.com/varunjakkampudi-tech/konic-salon-system/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/varunjakkampudi-tech/konic-salon-system/actions/workflows/pages.yml/badge.svg)](https://github.com/varunjakkampudi-tech/konic-salon-system/actions/workflows/pages.yml)
![Version](https://img.shields.io/badge/version-1.4.10-b08d3e)
![Unit tests](https://img.shields.io/badge/unit%20tests-34-success)
![Lighthouse budgets](https://img.shields.io/badge/Lighthouse-%E2%89%A595%20gated-success)
![HTML5](https://img.shields.io/badge/HTML5-semantic-e34f26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-responsive-1572b6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla%20ES%20modules-f7df1e?logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-b08d3e.svg)
![No trackers](https://img.shields.io/badge/trackers-none-success)
![No prices published](https://img.shields.io/badge/prices-not%20published-lightgrey)

**Live site:** https://varunjakkampudi-tech.github.io/konic-salon-system/
**Salon:** Near Vamsi Krishna Nagar, Adarsh Nagar, Bhimavaram, Andhra Pradesh 534202 ·
[Google Maps](https://maps.app.goo.gl/LnNCzL6HJsqc2mqq9) ·
Call / WhatsApp **+91 90302 21444** · Open daily **8 AM – 9 PM**

![Representative salon imagery in the KONIC charcoal and gold theme](images/salon.webp)

| Desktop (1440px regression baseline) | Mobile (390px regression baseline) |
| --- | --- |
| ![KONIC home — desktop](tests/screenshots/baseline/home-1440.png) | ![KONIC home — mobile](tests/screenshots/baseline/home-390.png) |

> Screenshots above are the committed screenshot-regression baselines in
> `tests/screenshots/baseline/` (320 / 390 / 768 / 1024 / 1440px, plus menu,
> lightbox, form-error and services states). CI re-captures and pixel-diffs
> them on every push. The selected **Option 2** design references (charcoal /
> gold / cream) live in [`designs/`](designs/README.md).

## Verified facts

Every business fact on the site comes from the salon's Google Maps listing,
checked **19 Dec 2026** (maintenance process: [docs/CONTENT.md](docs/CONTENT.md)).
Site copy should not add business claims beyond these verified facts.

| Fact | Verified value |
| --- | --- |
| Business | KONIC UNISEX SALOON |
| Address | Near Vamsi Krishna Nagar, **Adarsh Nagar, Bhimavaram, Andhra Pradesh 534202** |
| Phone / WhatsApp | **+91 90302 21444** (`tel:+919030221444`, `wa.me/919030221444`) |
| Hours | Daily **8 AM – 9 PM** (Asia/Kolkata) |
| Google rating | **4.9 from 229 reviews** (checked 19 Dec 2026) |
| Services (enquiry categories) | Haircut · Beard styling · Facial · Ear & nose piercing · Styling & finish |
| Accessibility / payments | Wheelchair-accessible entrance; cards and NFC mobile payments listed on Google |
| Prices | **No prices are published** — none are listed officially, so the site invents none. Clients confirm details with the salon. |

**Honest status:** client approval of the final wording, services list and
images is **pending**. The site is an appointment-*enquiry* site, not a
booking system: it never confirms a slot, takes payment, or stores form
details. A custom domain is a future step after client approval
([docs/SEO.md](docs/SEO.md)).

## Features

- **Live open/closed status** — computed in `Asia/Kolkata` regardless of the
  visitor's timezone (open 8:00 AM, closes 9:00 PM), shown in hero and location.
- **WhatsApp appointment enquiries at key points** — hero, per-service cards,
  sticky mobile Call / WhatsApp / Directions bar, and a validated enquiry
  form (name, service, preferred date/time) that composes a prefilled
  WhatsApp message. Last enquiry start time 8:30 PM; past dates/times (IST)
  are rejected with inline errors. Nothing is stored or submitted by the site.
- **Call and directions links** — `tel:` links and Google Maps directions.
- **Gallery with accessible lightbox** — keyboard support (arrows / Escape),
  captions, focus handling.
- **Reviews summary** — dated 4.9 / 229 Google rating note, linked to Maps;
  no `aggregateRating` structured data for third-party reviews.
- **Click-to-load map** — no third-party embed until the visitor asks for it,
  with loading, taking-longer and retry states.
- **Works without JavaScript** — content, call, WhatsApp and directions links
  are static HTML; JS only enhances (menu, lightbox, form, open-now status).
- **Performance and PWA metadata** — hero preload, lazy below-fold images, responsive
  `srcset` WebP (480 / 800 / full), web app manifest, custom 404, sitemap,
  Open Graph / Twitter cards and `HairSalon` JSON-LD.
- **Accessibility checks** — 44px touch targets, AA colour tokens,
  reduced-motion support, and Lighthouse accessibility budget ≥ 95 in CI.

## Why this stack

A single-page salon site does not need a framework, a backend or a database.
This project is **semantic HTML + modern CSS + vanilla ES modules** with
**zero runtime dependencies**: the whole experience is static files on
GitHub Pages, so there is no custom backend to operate for the site itself.
Pure logic (opening hours, enquiry validation, WhatsApp message building) is isolated in `logic.mjs` and unit
tested directly; `app.js` only wires it to the DOM. If the salon later needs
real bookings or payments, the logic can be reused in a framework app.

**Design:** Option 2 — charcoal, gold and cream salon design, selected
from generated theme options before implementation. Reference screens for
desktop, tablet and mobile are kept in [`designs/`](designs/README.md) and the
screenshot regression checks the committed widths and interaction states listed above.

## Architecture

```mermaid
flowchart LR
  Visitor[Visitor] --> Pages[GitHub Pages static site]
  Pages --> HTML[index.html<br/>semantic content, SEO, JSON-LD]
  Pages --> CSS[styles.css<br/>responsive theme]
  Pages --> App[app.js<br/>DOM enhancements]
  App --> Logic[logic.mjs<br/>pure hours + enquiry logic]
  Logic --> WA[WhatsApp enquiry handoff]
  HTML --> Tel[tel: call link]
  HTML --> Maps[Google Maps directions]
  App --> Map[Click-to-load map embed]
```

## Appointment-enquiry flow

```mermaid
flowchart TD
  A[Choose a service or open the enquiry form] --> B{Entry point}
  B -->|Service card| C[Prefilled WhatsApp enquiry for that service]
  B -->|Enquiry form| D[Name, service, preferred date and time]
  D --> E{Validate in Asia/Kolkata}
  E -->|Valid: today/future, 8:00 AM–8:30 PM start| F[Compose WhatsApp message]
  E -->|Invalid| G[Inline errors, nothing sent]
  G --> D
  C --> H[WhatsApp opens to +91 90302 21444]
  F --> H
  H --> I[Salon confirms availability on WhatsApp]
```

The site never confirms an appointment itself — confirmation always happens
in the WhatsApp conversation with the salon.

## CI / CD flow

```mermaid
flowchart LR
  Push[Push to develop] --> Check[npm run check<br/>34 unit tests + content validator]
  Check --> Browser[Browser tests<br/>headless Chrome]
  Check --> Shots[Screenshot regression<br/>320–1440px + states]
  Check --> LH[Lighthouse CI<br/>budgets in lighthouserc.json]
  Browser --> Ready{Checks pass}
  Shots --> Ready
  LH --> Ready
  Ready -->|Sync develop to main| Verify[Pages verify job<br/>unit/content + browser + screenshots]
  Verify -->|Pass| Deploy[GitHub Pages deploy]
  Deploy --> Live[Live site]
```

Deployment is **gated**: the Pages workflow re-runs unit/content checks, browser tests and
screenshot regression in its `verify` job, and `deploy` only runs if verify
passes. Lighthouse runs in CI, not in the Pages `verify` job.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html` | The page — hero, services, about, gallery, reviews, enquiry form, location, FAQ, footer |
| `404.html` | Custom not-found page (rooted paths for GitHub Pages) |
| `styles.css` | Option 2 charcoal / gold / cream theme, responsive layout |
| `app.js` | DOM enhancements: menu, lightbox, form wiring, open-now, map |
| `logic.mjs` | Pure, unit-tested logic: IST hours, enquiry validation, WhatsApp URLs |
| `images/` | Responsive WebP imagery (480 / 800 / full widths) |
| `designs/` | Selected Option 2 design references — see [designs/README.md](designs/README.md) |
| `tests/` | Unit tests, browser tests, screenshot regression + baselines |
| `scripts/validate.mjs` | Content validator: checks required facts and files, selected excluded terms, and published-price symbols |
| `docs/` | Content sources, accessibility audit, SEO plan, Lighthouse QA, local test pack |
| `.github/workflows/` | `ci.yml` (tests + screenshots + Lighthouse) and `pages.yml` (gated deploy) |

## Run locally

No build step. Node 20+ is only needed for the test tooling.

```bash
git clone https://github.com/varunjakkampudi-tech/konic-salon-system.git
cd konic-salon-system
git checkout develop
npm ci            # test tooling only (puppeteer-core)
npm run serve     # python3 -m http.server 4173
# Open http://localhost:4173
```

## Tests and quality gates

```bash
npm run check              # 34 unit tests + content validation (verified facts, no prices)
npm run test:browser       # headless-Chrome behaviour tests (needs Chrome, CHROME_PATH)
npm run test:screenshots   # screenshot regression: 320/390/768/1024/1440 + menu/lightbox/form states
npm run lighthouse         # Lighthouse CI budgets (lighthouserc.json)
```

| Gate | What it proves | Where |
| --- | --- | --- |
| Unit tests (34) | IST open/closed boundaries, enquiry validation, WhatsApp message, verified facts, no invented prices, SEO/404/no-JS/accessibility hooks | `tests/site.test.mjs` |
| Content validator | Checks required facts and files, selected excluded terms, and published-price symbols | `scripts/validate.mjs` |
| Browser tests | Real Chrome behaviour: menu, lightbox, form errors, map states, overflow checks | `tests/browser.mjs` |
| Screenshot regression | Pixel-diff against committed baselines at five widths plus interaction states | `tests/screenshots.mjs` |
| Lighthouse CI | Performance / Accessibility / Best Practices ≥ 95 (error), SEO ≥ 95 (warn), median of 3 runs | `lighthouserc.json`, [docs/LIGHTHOUSE.md](docs/LIGHTHOUSE.md) |

CI runs all of the above on pushes and pull requests to `main` and `develop`.
The Pages deploy is gated on unit/content checks, browser tests and screenshot
regression; Lighthouse is a CI gate, not a Pages `verify` step.

## Deployment

- **Branch model:** all work happens directly on **`develop`**; only `main`
  (production) and `develop` exist. Sync `develop` → `main` only when checks pass.
- **Hosting:** GitHub Pages deploys from `main` via
  `.github/workflows/pages.yml`, gated on its `verify` job.
- **Custom domain:** future step, only after client approval and domain
  purchase — full DNS, canonical-URL and Search Console checklist in
  [docs/SEO.md](docs/SEO.md).

## Documentation

- [Content sources and approval status](docs/CONTENT.md) — verified facts, rating maintenance, imagery honesty
- [Design references](designs/README.md) — selected Option 2 screens, desktop / tablet / mobile
- [Local test pack](docs/LOCAL-TEST.md) — manual checks before a release
- [Lighthouse QA](docs/LIGHTHOUSE.md) — budgets, how to run, where scores are recorded
- [Search Console and custom-domain crawl plan](docs/SEO.md)
- [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) ·
  [Security](SECURITY.md) · [Code of Conduct](CODE_OF_CONDUCT.md)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Two rules are non-negotiable: **never
publish a price or a business claim that is not verified** in
[docs/CONTENT.md](docs/CONTENT.md), and keep the UI faithful to the selected
Option 2 design references.

## License

[MIT](LICENSE) © KONIC Unisex Saloon website contributors. The MIT license
covers this repository's code and documentation. It does **not** license the
KONIC name, logo, business identity, Google reviews, or third-party imagery —
those remain the property of their respective owners.
