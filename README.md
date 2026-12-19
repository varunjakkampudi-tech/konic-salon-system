# KONIC Unisex Saloon — Bhimavaram

Premium static website for **KONIC UNISEX SALOON**, Adarsh Nagar, Bhimavaram.
Ivory / espresso / gold design with call, WhatsApp appointment enquiry, directions,
gallery, reviews summary, opening-hours status and sticky mobile actions.

![KONIC salon](images/salon.webp)

## Verified facts
- Address: Near Vamsi Krishna Nagar, Adarsh Nagar, Bhimavaram, Andhra Pradesh 534202
- Phone / WhatsApp: +91 90302 21444
- Hours: Daily 8 AM – 9 PM
- Google rating: 4.9 from 229 reviews (checked 19 Dec 2026; see rating maintenance in docs/CONTENT.md)
- Wheelchair-accessible entrance; cards and NFC payments listed on Google

Client approval of final wording/images is pending. No prices are published on this site; clients confirm details with the salon.

## Run locally
```bash
npm run serve
# open http://localhost:4173
```

## Check
```bash
npm run check            # unit tests + content validation
npm run test:browser     # browser tests (needs Chrome, CHROME_PATH)
npm run test:screenshots # screenshot regression: 320/390/768/1024/1440 + menu/lightbox/form states
npm run lighthouse       # Lighthouse CI budgets (lighthouserc.json)
```
CI runs all of the above; Pages deploy is gated on the same verify job.

## Structure
```mermaid
flowchart LR
  Visitor --> Hero --> Services --> WhatsApp[WhatsApp enquiry]
  Visitor --> Gallery
  Visitor --> Location --> Maps[Google Maps directions]
  Visitor --> Call[tel: call]
```

## Deployment
GitHub Pages deploys from `main` via `.github/workflows/pages.yml`.
Work happens on `develop`; sync to `main` only when checks pass.

## Docs
- [Local test pack](docs/LOCAL-TEST.md)
- [Content sources and approval status](docs/CONTENT.md)
- [Search Console and custom-domain crawl plan](docs/SEO.md)
- [Lighthouse QA](docs/LIGHTHOUSE.md)

## Repository description
GitHub repository description (set in repo settings):
"KONIC Unisex Saloon, Adarsh Nagar, Bhimavaram — premium salon website with WhatsApp appointment enquiries, call and directions."

## Release

v1.3.0 adds screenshot regression baselines, Lighthouse budgets, and a gated Pages deploy.

