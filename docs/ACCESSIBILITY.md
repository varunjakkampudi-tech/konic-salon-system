# Accessibility Audit Record

Date: 20 Dec 2026 · Build: v1.4.2+ gallery/accessibility fix · Method:
automated browser checks (including zoom/text-spacing emulation and
synthetic keyboard events) plus keyboard/ARIA code audit. This is **not** a
human screen-reader sign-off; a person using NVDA/JAWS/VoiceOver/TalkBack
should still complete the checklist below before claiming that.

## Checked

| Area | Result |
|---|---|
| Skip link, landmarks, heading order | Present; one h1, section h2s, card h3s |
| Header / mobile menu | aria-expanded/controls, Escape closes, focus returns to button (browser-tested) |
| Form labels and errors | Every field labelled; error region role=alert, status role=status, focus moves to the first invalid field; if the WhatsApp popup is blocked, focus moves to the fallback link |
| Lightbox | Native dialog, labelled prev/next/close, caption text, Escape close, focus return |
| Open/closed + map status | role=status announcements; map error role=alert with retry |
| FAQ | Native details/summary, keyboard operable, 44px targets, visible focus |
| Contrast / hit areas / reduced motion | Automated contrast + 44px checks in browser suite; prefers-reduced-motion respected |
| Images | Meaningful alt text; gallery thumbnail, full image, caption, aria-label and visible label checked against the same scene; decorative icons aria-hidden via sprite usage |
| 200% zoom reflow | Automated emulation: 640 CSS px viewport at deviceScaleFactor 2 (1280px at 200%); no horizontal overflow or clipped headings in the browser suite |
| WCAG 1.4.12 text-spacing | Automated override of line-height 1.5, paragraph spacing 2em, letter-spacing .12em and word-spacing .16em; no horizontal overflow or clipped headings/buttons/links/summaries in the browser suite |
| keyboard-only operation | Automated Tab/Enter/Arrow/Escape events: skip link is first focus, menu opens and Escape returns focus, FAQ summary toggles, gallery opens on Enter, arrows change caption/image, Escape closes and returns focus to the opening thumbnail |

## Still required (human)

- NVDA + Chrome (Windows) and VoiceOver + Safari (iOS) pass over menu,
  form errors, lightbox and map states; record tester, date and findings here.
- 200% zoom and text-spacing pass on a physical device (the automated
  emulation above does not replace checking real browser zoom, pinch zoom
  and user font settings on hardware).

Until that row is filled, describe accessibility as "automated and
code-audited", never "screen-reader verified".
