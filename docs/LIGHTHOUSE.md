# Lighthouse QA

CI job `lighthouse` runs Lighthouse CI on every push/PR (budgets in `lighthouserc.json`: Performance >=90 warn, Accessibility/Best Practices >=95 error, SEO >=95 warn) and uploads the report as the `lighthouse-report` artifact. Record measured scores from that artifact per release.

Manual run against the live site (or a local server) before each release:

```bash
npm run serve   # terminal 1, local only
npx --yes lighthouse https://varunjakkampudi-tech.github.io/konic-salon-system/ \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=html --output-path=docs/screenshots/lighthouse.html --quiet
npx --yes lighthouse http://localhost:4173/ --preset=desktop \
  --only-categories=performance,accessibility,best-practices,seo --quiet
```

Budgets to hold: Performance >=90, Accessibility >=95,
Best Practices >=95, SEO >=95 on mobile emulation; no accessibility
audit failures for contrast, labels, names or heading order.
Record the date, URL and four scores here after each run; do not
publish a score that was not measured on the current build.

| Date | URL | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Not measured | Live GitHub Pages | — | — | — | — |
