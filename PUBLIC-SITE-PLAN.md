# KONIC Studio — public website and booking addendum

**10 December 2026 | Approved to start implementation | Launch not authorized by this note**

Varun approved the staff architecture and added a customer-facing site. The original DESIGN.md and printable architecture review are the historical review baseline. This addendum supersedes the planning-only hold for implementation and the exclusion of a public site; nothing here authorizes a production launch, vendor spend or transmitting real customer data.

## Brand and experience
Proposed public masthead: **KONIC Studio**. Descriptor: **Unisex salon · Bhimavaram**. Keep the listed business name and Maps location in the location section, not a made-up address or identity. Confirm chosen display name, visual rights and store details before release. Visual direction: muted forest, warm ivory, brushed brass, oversized editorial typography, real site photography if approved, restrained transitions and a short silent wordmark motion clip. Never present stock or concept imagery as the actual shop. Respect reduced-motion preference; static poster and text remain usable without video. Mobile visitor path: Services → rates → appointment request; sticky bottom WhatsApp / request action must respect safe area and never cover form controls or content. No forced install, autoplay sound, or client tracking.

## What ships first
- Buildless static HTML/CSS/JS in public-site/. Customer browsing does not hit the local staff server. Use approved service catalog with integer-paise rates, exact versus from pricing distinguished, optional duration, locale formatting and last updated marker. Use clearly unfinished price/contact states in private preview only; no fabricated rates, hours, testimonials or phone number.
- Appointment request captures service and preferred IST date/time. Use an HTTPS wa.me link with the verified public business number (country code, digits only) and encoded minimum request text. Mobile usually hands off to WhatsApp if installed; desktop/browser can continue via WhatsApp Web. Browser/OS decides. User sees the draft and sends it themselves. No automatic sends, PII stored by the site, payments or live availability claimed. Admin confirms/reschedules in WhatsApp, then creates appointment in the staff app. Without a verified number, preview still supports making/copying an enquiry; disable outbound channel rather than using a wrong recipient.
- Real-time slot confirmation is a separate milestone, not a static-site capability. Use a separate public booking service only after approval: publish checked availability without client/staff PII, validate time in IST, atomic slot reservation plus idempotency/rate limits, minimize retention, and sync only required data via authenticated outbound polling from the shop. Do not tunnel or open the POS network. If availability cannot be verified, stop instant booking and fall back to request-only. No invented confirmed times.
- Local staff work stays in staff-app/ on separate branch, POS behind approved-device and employee auth. Only staff reads/writes salon data; public brochure has no credentials, database connection, filesystem access, analytics, or route into POS. Staff foundation first; booking/checkout/commission and invoices follow reviewed acceptance gates.

## Visitor flow
~~~mermaid
flowchart LR
 A[Customer opens static KONIC site] --> B[Browse approved services and INR prices]
 B --> C[Choose preferred day and service]
 C --> D{Approved public WhatsApp number?}
 D -- No --> E[Preview or copy enquiry only]
 D -- Yes --> F[Open user-controlled WhatsApp draft]
 F --> G[Reception checks availability and confirms]
 G --> H[Staff records booking on private POS]
~~~

## Acceptance and release
1. Test at narrow mobile, tablet and desktop widths; keyboard and screen zoom usable, action remains reachable, no footer overlap, no horizontal scrolling. Check Chrome and actual mobile Safari/Android before claiming those devices.
2. Verify known-catalog rates, unpriced entries, request validation, dates in shop timezone, correct signed-off recipient, URL encoding and draft contents without sending during tests. No “booked” indication without human or validated booking confirmation.
3. Performance: local compressed assets; video opt-in with poster, no video fetch until selected where practical; caption or text equivalent when meaningful. Only use original/licensed assets with a recorded release.
4. Owner supplies verified business WhatsApp number and approved rate card, services, hours, branding and public hosting go-ahead. Confirm whether a human-confirmed request is sufficient for first release. Launch and cost decisions remain separate.
