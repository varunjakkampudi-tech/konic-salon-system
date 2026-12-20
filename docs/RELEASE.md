# Release Evidence

This record ties a published version to its source commit and automated
checks. Update it for every release; do not carry evidence forward to a
different commit.

## v1.4.12 — 20 Dec 2026

| Item | Evidence |
| --- | --- |
| Version | `1.4.12` in `package.json`, README badge, accessibility audit header and social-image URL |
| Source | `main` merge commit `6da0c19` from pull request #24 |
| Pull request | https://github.com/varunjakkampudi-tech/konic-salon-system/pull/24 |
| CI | Run #285 on `main` passed, including the test and Lighthouse jobs |
| Deployment | GitHub Pages deployment #21 succeeded on the same merge commit |
| Live site | https://varunjakkampudi-tech.github.io/konic-salon-system/ |
| Release | https://github.com/varunjakkampudi-tech/konic-salon-system/releases/tag/v1.4.12 |
| Local gate | `npm run check` — 34 unit tests plus content validation |
| Browser gates | Browser behaviour tests and screenshot regression run in CI and in the Pages verify job |
| Lighthouse | Budgets and recorded measurements are in [LIGHTHOUSE.md](LIGHTHOUSE.md); do not reuse a score for a later build |

## Release checklist

1. Work on `develop`; keep only `develop` and `main`.
2. Bump every current version label together: `package.json`,
   `package-lock.json`, README badge, `docs/ACCESSIBILITY.md`, social-image
   URL, test expectations, service-worker cache name and `CHANGELOG.md`.
3. Run `npm run check`, browser tests and screenshot regression.
4. Merge to `main` only after CI passes; confirm Pages deployment succeeds
   on the exact merge commit.
5. Verify the live page, metadata, images, FAQ, enquiry flow and footer.
6. Publish the GitHub release from the verified `main` commit and replace
   the evidence table above.

## External gates

Automated evidence does not replace salon-owner approval of the facts,
services, wording and image use, or a human screen-reader pass. Those
remain external launch gates and must not be described as completed until
they are recorded with a date and reviewer.
