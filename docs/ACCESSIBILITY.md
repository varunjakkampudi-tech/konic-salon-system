# Accessibility Audit Record

Date: 20 Dec 2026 · Build: v1.4.1 candidate · Method: automated browser
checks plus manual-equivalent keyboard/ARIA code audit. This is **not** a
human screen-reader sign-off; a person using NVDA/JAWS/VoiceOver/TalkBack
should still complete the checklist below before claiming that.

## Checked

| Area | Result |
|---|---|
| Skip link, landmarks, heading order | Present; one h1, section h2s, card h3s |
| Header / mobile menu | aria-expanded/controls, Escape closes, focus returns to button (browser-tested) |
| Form labels and errors | Every field labelled; error region role=alert, status role=status, focus moves to error summary |
| Lightbox | Native dialog, labelled prev/next/close, caption text, Escape close, focus return |
| Open/closed + map status | role=status announcements; map error role=alert with retry |
| FAQ | Native details/summary, keyboard operable, 44px targets, visible focus |
| Contrast / hit areas / reduced motion | Automated contrast + 44px checks in browser suite; prefers-reduced-motion respected |
| Images | Meaningful alt text; decorative icons aria-hidden via sprite usage |

## Still required (human)

- NVDA + Chrome (Windows) and VoiceOver + Safari (iOS) pass over menu,
  form errors, lightbox and map states; record tester, date and findings here.
- 200% zoom and text-spacing pass on a physical device.

Until that row is filled, describe accessibility as "automated and
code-audited", never "screen-reader verified".
