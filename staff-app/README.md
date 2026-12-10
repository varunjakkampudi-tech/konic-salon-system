# KONIC staff foundation

This is the first runnable staff API checkpoint for the private, local-first KONIC salon system. It intentionally does **not** allow sign-in, staff operations, customer access, checkout, bookings or invoice delivery. The public contact site is a separate deployable surface and must not forward any request to this API.

## Start on the same computer

Use Node 22 (22.20 or newer in the 22 series) and npm from this folder.

    npm ci
    npm run typecheck
    npm test
    npm start

Open http://127.0.0.1:4310/healthz in the browser on the **same** computer. No proxy or LAN access is supported in this checkpoint. The listener is fixed to the IPv4 loopback address; KONIC_PORT may select another unprivileged port. Stop with Ctrl+C. A failed bind exits nonzero.

| Endpoint | Expected behavior |
| --- | --- |
| GET /healthz | 200: HTTP process reachable, not business readiness |
| GET /readyz | 503: foundation only. A successful dependency diagnostic cannot open it |
| /api/v1 and subroutes | 503: staff operations closed before body processing |
| Other paths | 404: no public UI, customer assets or POS data |

Health and failure responses are not cached, use server-generated correlation IDs, and do not expose exception or request details. This development server does not establish production TLS, browser security, device enrollment, role permissions or production readiness.

## Isolated PostgreSQL diagnostic (optional)

Only an operator with a disposable local PostgreSQL instance or an already approved development connection should supply KONIC_DATABASE_URL as an environment variable. Do not copy it into any file, shell history, code or logs. Format (illustrative, not a usable account):

    postgresql://EXAMPLE_USER@127.0.0.1:5432/EXAMPLE_DATABASE

After building, run npm run check:db. It opens a bounded local connection, runs one SELECT 1 and closes it. If the database requests a password, it must be present in the explicit URL; ambient PGPASSWORD and pgpass files are not used. It rejects remote destinations and connection URL options; it does not create a schema, user, database, service, fixture or application data. A success means connectivity only. Do not use this loopback-only diagnostic as the production database deployment configuration.

## Next verified increments

1. Define module APIs for identity, catalog, visits, checkout, ledgers/reporting, delivery and operations. Add reviewed migrations with isolated real PostgreSQL tests.
2. Implement browser-trusted LAN HTTPS, trusted proxy and managed-device enrollment/identity, local individual employee credentials/sessions and deny-by-default role policies. Verify exact device, revocation and outage criteria before any routing change.
3. Add the front-desk UI, atomic checkout/adjustments and ledgers; validate payments, numbering, reports and backup recovery before a real-data pilot.
4. Leave the separate public site on manual/WhatsApp booking unless a separately reviewed gateway is approved. Do not put the POS behind a public route.

Read the approved design in [DESIGN.md](../DESIGN.md). No AWS or external service contracts are required for this checkpoint.
