# Design Screens

These design screens define the KONIC Unisex Saloon website layout:
charcoal, gold and cream, with consistent theme, icons and typography on
desktop, tablet and mobile. Keep them aligned with the implemented UI.
If the design direction changes, update the screens and note the change
in [../CHANGELOG.md](../CHANGELOG.md).

## Screens

| Screen | File | Shows |
| --- | --- | --- |
| Desktop home | [`desktop-home/option-2-selected.webp`](desktop-home/option-2-selected.webp) | Home: hero, rating strip, services entry |
| Desktop services | [`desktop-services/reference.webp`](desktop-services/reference.webp) | Service cards (haircut, beard, facial, piercing) |
| Desktop gallery + booking enquiry | [`desktop-gallery-booking/reference.webp`](desktop-gallery-booking/reference.webp) | Gallery and appointment-enquiry form |
| Desktop contact + 404 | [`desktop-contact-404/reference.webp`](desktop-contact-404/reference.webp) | Location/contact and not-found page |
| Tablet home | [`tablet-home/option-2-tablet-reference.webp`](tablet-home/option-2-tablet-reference.webp) | Tablet home layout |
| Mobile home | [`mobile-home/reference.webp`](mobile-home/reference.webp) | Mobile home with sticky Call / WhatsApp / Directions bar |

![KONIC desktop home design](desktop-home/option-2-selected.webp)

| Tablet | Mobile |
| --- | --- |
| ![KONIC tablet home design](tablet-home/option-2-tablet-reference.webp) | ![KONIC mobile home design](mobile-home/reference.webp) |

## How the screens are used

- **Before UI work:** compare the planned change against these screens.
- **After UI work:** check every section at desktop, tablet and mobile
  widths against the screens, then run the screenshot regression suite
  (`npm run test:screenshots`); committed baselines live in
  `../tests/screenshots/baseline/` (320 / 390 / 768 / 1024 / 1440px plus
  menu, lightbox, form-error and services states).
- **Content rules still apply on every screen:** verified facts only
  (Adarsh Nagar, Bhimavaram; +91 90302 21444; daily 8 AM – 9 PM; 4.9 from
  229 Google reviews, checked 19 Dec 2026) and **no prices anywhere** —
  see [../docs/CONTENT.md](../docs/CONTENT.md).
- Keep the screens aligned with the implemented theme, typography,
  spacing and content standards in [../docs/CONTENT.md](../docs/CONTENT.md).
