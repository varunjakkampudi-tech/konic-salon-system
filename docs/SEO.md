# Search Console and Custom-Domain Crawl Plan

Current live URL: https://varunjakkampudi-tech.github.io/konic-salon-system/
Canonical, Open Graph, `robots.txt` and `sitemap.xml` all point there.

## Google Search Console (do once, after client approval)

1. Add a URL-prefix property for the live URL in Search Console using an
   account the salon owner controls or formally shares.
2. Verify ownership (HTML file or meta tag method; commit the verification
   file to the repo root on `develop`, sync to `main`, confirm it loads).
3. Submit `sitemap.xml` under Sitemaps; confirm status "Success".
4. URL Inspection on the homepage: confirm "URL is on Google", canonical
   matches the live URL, and mobile usability passes. Request indexing
   after any major content change.
5. Monthly: check Coverage/Pages for excluded or error URLs, Performance
   for queries (expect "konic salon bhimavaram" / "salon adarsh nagar"),
   and Enhancements for structured-data warnings.
6. Add the website URL to the salon's Google Business Profile so Maps
   searchers reach the site; keep name, address and phone identical
   everywhere (Adarsh Nagar, Bhimavaram 534202, +91 90302 21444).

## Custom domain (only after client approval and domain purchase)

1. Buy the domain in the client's name/account; enable auto-renew.
2. DNS: apex `A` records to GitHub Pages IPs (185.199.108.153,
   185.199.109.153, 185.199.110.153, 185.199.111.153) and `www` `CNAME`
   to `varunjakkampudi-tech.github.io`. Verify current Pages IPs in
   GitHub docs before saving.
3. Repo Settings → Pages: set custom domain, wait for the TLS
   certificate, then enable "Enforce HTTPS".
4. Update every absolute URL in one commit: canonical, `og:url`,
   `og:image`, `twitter:image`, JSON-LD, `robots.txt` sitemap line,
   `sitemap.xml` `<loc>` + `<lastmod>`, README live link, and the rooted
   paths in `404.html` (drop the `/konic-salon-system/` prefix).
5. Search Console: add the domain property, verify by DNS TXT, submit
   the new sitemap, and use Change of Address from the old property.
   GitHub Pages redirects the old github.io URL to the custom domain.
6. Update the Google Business Profile website link and re-check crawl:
   URL Inspection on the new homepage, confirm the old URL reports the
   redirect and the new canonical is selected.
