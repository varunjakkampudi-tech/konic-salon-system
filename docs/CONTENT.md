# Content Sources and Approval Status

Business name, address (Adarsh Nagar, Bhimavaram, Andhra Pradesh 534202),
phone, hours, rating (4.9 from 229 Google reviews), accessibility and
payment facts were verified from the Google Maps listing linked for this
project on 19 Dec 2026. No service prices are published because none are
listed officially; service categories are generic enquiry options only.

**Approval status: client approval is pending.** The salon owner has not
yet approved the final wording, images, services list or this website.
Nothing on the site claims owner approval; do not add such wording until
the client confirms in writing. Before launch, the client should confirm
the phone/WhatsApp number, hours, services offered and image use.

**Release gate:** do not treat this website as client-approved or a final
salon launch until the salon owner confirms the facts, copy, services and
image use in writing. This is an external owner decision and cannot be
resolved by code or CI.

## Rating maintenance

Google ratings change. Re-check the Maps listing at least monthly, and
whenever the salon reports a change. When the rating or review count
changes, update every occurrence together so the site never disagrees
with itself:

- `index.html` — hero rating line, highlights strip, about badge and reviews section,
  including the "checked <date>" note in all four places. The meta
  description carries no rating figures, so it never goes stale.
- `index.html` JSON-LD `dateModified` and `sitemap.xml` `<lastmod>` —
  set both to the re-check date.
- `README.md` verified-facts list and this file.
- `tests/site.test.mjs` / `scripts/validate.mjs` expected strings.

Do not add `aggregateRating` structured data for third-party Google
reviews; the dated, linked rating note is the truthful presentation.

## Locality wording

Use **Adarsh Nagar, Bhimavaram** consistently (title, meta, hero, strip,
location, footer). "Near Vamsi Krishna Nagar" is only the landmark line
in the full postal address, not a second locality.

## Service imagery honesty

The current hero, service, about and gallery imagery is representative salon imagery created for this site in the selected charcoal,
gold and cream theme; it is not confirmed photography of KONIC clients,
staff, premises or results. Gallery thumbnails and responsive variants
are derivatives of the same full image shown in the lightbox, and each
caption/alt text describes that scene. Owner approval of all imagery is pending (see approval status above); replace representative imagery
with owner-approved salon photos when the client supplies them, and
never caption representative imagery as KONIC's own work.
