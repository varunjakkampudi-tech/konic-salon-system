# KONIC Unisex Saloon — Bhimavaram

Premium static website for **KONIC UNISEX SALOON**, Adarsh Nagar, Bhimavaram.
Ivory / espresso / gold design with call, WhatsApp booking enquiry, directions,
gallery, reviews summary, opening-hours status and sticky mobile actions.

![KONIC salon](images/salon.webp)

## Verified facts
- Address: Near Vamsi Krishna Nagar, Adarsh Nagar, Bhimavaram, Andhra Pradesh 534202
- Phone / WhatsApp: +91 90302 21444
- Hours: Daily 8 AM – 9 PM
- Google rating: 4.9 from 229 reviews
- Wheelchair-accessible entrance; cards and NFC payments listed on Google

No prices are published on this site; clients confirm details with the salon.

## Run locally
```bash
npm run serve
# open http://localhost:4173
```

## Check
```bash
npm run check
```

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
- [Content sources](docs/CONTENT.md)
