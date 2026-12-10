# KONIC Studio — public website

Local design and implementation preview, separate from the staff-only salon app. No application API, records, third-party scripts, tracking, customer storage, booking submission or server-side messaging. The confirmed listing name used in the architecture brief is KONIC UNISEX SALOON; the studio display name is a proposed brand. The Maps link is the owner-supplied location reference.

## Preview

Open `index.html` directly or use a local static server on loopback. No packages or compilation are required. Run `node --test studio.test.cjs` and `node launch-check.cjs` from this directory. Checks deliberately fail launch with an unapproved configuration. Do not publish the preview: the robots directive is a discovery signal only, not an access control. An intentional public release should get a fresh review and explicit publication decision.

## Launch settings

1. Get the owner's written approval for the display name, listing, messaging number, actual salon menu/prices, rate-card date, and hours. Don't reuse a similarly named shop's details. Configure them in `studio-config.js`; prices are INR integer paise, support exact or starting prices, and duration can be omitted. Check copy/addresses in the actual UI.
2. Set `ownerApproved` only after review. Run the launch checker and unit tests and verify the phone number belongs to the studio. Native WhatsApp or WhatsApp Web depends on the customer's device and login; `wa.me` prefills a draft and does not send, verify availability, or book a slot. Test navigation to your opted-in test number on mobile and desktop before enabling any public promotion.
3. Approve the assets. The portrait is original vector artwork and the motion piece is original silent studio identity art. Neither is staff/customer photography, footage of the salon, or a depiction of the location. Motion never plays automatically; the native player is keyboard-accessible and has no dialogue to caption.
4. Run public-host header validation before go-live: a self-only content policy (allow the local SVG/CSS/JS/media; no public backend connection), deny framing, no-referrer, MIME controls, and HTTPS. No public route should reach the staff LAN or database. Keep release traceable and retain the last verified static bundle for rollback.

Until launch, example service categories are explicitly unconfirmed, pricing and hours are not invented, and the bottom WhatsApp control links to the local preview composer rather than an unrelated number. Clipboard failure falls back to text selection. The form has no named form controls or HTTP
submission mode, and starts disabled until client initialization succeeds.
