# Design References — Option 2 (Selected)

These are the **selected Option 2** design references for the KONIC Unisex
Saloon website: charcoal / gold / cream, premium salon feel. They are the
visual contract for the implemented UI — same theme, icons and typography on
desktop, tablet and mobile, with no broken, clipped or overflowing layout.
Keep them in the repo like a Figma file; do not delete or rename them when
the UI changes. If the design direction ever changes, add the new selected
references first and note the change in [../CHANGELOG.md](../CHANGELOG.md).

## Reference screens

| Screen | Reference | Shows |
| --- | --- | --- |
| Desktop home | [`desktop-home/option-2-selected.webp`](desktop-home/option-2-selected.webp) | Selected Option 2 home: hero, rating strip, services entry |
| Desktop services | [`desktop-services/reference.webp`](desktop-services/reference.webp) | Service cards (haircut, beard, facial, piercing) |
| Desktop gallery + booking enquiry | [`desktop-gallery-booking/reference.webp`](desktop-gallery-booking/reference.webp) | Gallery and appointment-enquiry form |
| Desktop contact + 404 | [`desktop-contact-404/reference.webp`](desktop-contact-404/reference.webp) | Location/contact and not-found page |
| Tablet home | [`tablet-home/option-2-tablet-reference.webp`](tablet-home/option-2-tablet-reference.webp) | Tablet layout of the selected theme |
| Mobile home | [`mobile-home/reference.webp`](mobile-home/reference.webp) | Mobile home with sticky Call / WhatsApp / Directions bar |

![Option 2 — desktop home (selected)](desktop-home/option-2-selected.webp)

| Tablet | Mobile |
| --- | --- |
| ![Option 2 — tablet home](tablet-home/option-2-tablet-reference.webp) | ![Option 2 — mobile home](mobile-home/reference.webp) |

## How the references are used

- **Before UI work:** compare the planned change against these screens.
- **After UI work:** check every section at desktop, tablet and mobile
  widths against the references, then run the screenshot regression suite
  (`npm run test:screenshots`); committed baselines live in
  `../tests/screenshots/baseline/` (320 / 390 / 768 / 1024 / 1440px plus
  menu, lightbox, form-error and services states).
- **Content rules still apply on every screen:** verified facts only
  (Adarsh Nagar, Bhimavaram; +91 90302 21444; daily 8 AM – 9 PM; 4.9 from
  229 Google reviews, checked 19 Dec 2026) and **no prices anywhere** —
  see [../docs/CONTENT.md](../docs/CONTENT.md).
- Reference imagery is design direction, not a claim about the salon's
  interior, staff or results; imagery honesty rules are in
  [../docs/CONTENT.md](../docs/CONTENT.md).
