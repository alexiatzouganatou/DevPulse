# DevPulse
API & Website Monitoring Platform — portfolio MVP.

## What works
React + TypeScript console, Node.js / Express REST API, PostgreSQL schema, per-user access control, hashed passwords (scrypt), expiring opaque bearer sessions, manual HTTPS HEAD checks, recent check history, filter/search, sample uptime and latency chart. Authentication tokens stay in memory; reload requires sign-in. Deleting a monitor cascades to its history. No third-party service keys are needed.

Demo deployment uses **simulated checks and localStorage**, no authentication or database. Demonstration domains are illustrative, not live monitored services. Full backend uses real network probes, but only when deployed with a PostgreSQL connection. Probe requests use HTTPS with DNS address validation and pinned IP, no redirects, timeout, limited concurrency. The monitor accepts only public HTTPS targets on port 443. HEAD can yield different results from GET, and 3xx is counted as healthy without following redirects.

## Cloud workflow (iPad)
1. Create a GitHub repository called devpulse. Unzip the source in Files on iPad. A cloud IDE such as GitHub Codespaces (subject to account eligibility/usage limits) is easiest: open the empty repository's Codespace, upload the extracted project files, commit and push. Include hidden .github and .gitignore files; do not upload .env or node_modules. Alternatively upload files via GitHub web UI preserving folders.
2. In Codespaces terminal: `npm ci`, `npm test`, `npm run build`. GitHub Actions also runs tests and build on push / PR.
3. For a live full-stack deployment, open Render dashboard, create a Blueprint from your repo using render.yaml. Review current plans and pricing before provisioning a web service and PostgreSQL database. The Blueprint wires DATABASE_URL; do not publish secrets. Set the service to HTTPS. Build: npm ci --include=dev && npm run build. Start: npm start. Health check: /api/health. Verify with a new account and your own public endpoint. If not using Render, any Node host with PostgreSQL and HTTPS works.
4. For static demo only: `VITE_DEMO=true npm run build` then host dist/ (root path). Demo does not need a database or server. For real mode omit VITE_DEMO. GitHub Pages alone cannot run Express.
5. Portfolio: show the demo, GitHub README, green CI, and screenshots; accurately disclose AI-assisted scaffolding.

## Architecture
```
React dashboard → JSON/HTTP → Express routes → PostgreSQL
                                  ↓
                           HTTPS HEAD checker
                                  ↓
                         Public endpoint (pinned IP)
```
Tables: users, sessions, monitors, checks. Users own monitors; checks belong to monitors. API filters all user-owned resources by session user ID. Authentication uses scrypt password hashes and SHA-256 token hashes (not JWT). Never expose DATABASE_URL. SQL uses parameter placeholders.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Database readiness |
| POST | /api/auth/register | Create account (email, password >=12 chars) |
| POST | /api/auth/login | Issue session token |
| POST | /api/auth/logout | Revoke session |
| GET | /api/monitors | List owned monitors and latest 50 checks each |
| POST | /api/monitors | Create {name,url} |
| POST | /api/monitors/:id/check | Execute and save check |
| DELETE | /api/monitors/:id | Delete monitor & history |
Protected calls: Authorization: Bearer TOKEN. Sessions expire after 8 hours.

## Verification
`npm test` runs 3 test cases covering scrypt, public-IP/URL checks and HTTP integration with embedded PGlite (PostgreSQL engine) + stubbed network check. It tests unauthorized access, duplicates, incorrect login, ownership isolation, create/check/history/delete and logout. `npm run build` type-checks and bundles the app. Actual externally hosted PostgreSQL and real outbound probes require deployment verification; integration tests intentionally stub networking.

## MVP limitations
Manual checks only; no background scheduler, alerts, distributed job queue or full production security audit. Uptime reflects recorded retained checks, not continuous uptime or SLA. No confirmation/reset email, MFA, SSO or distributed rate limiting. The synchronous password hash is acceptable for this small MVP but move to async scrypt for higher throughput; set per-user quotas and network egress controls before public multi-tenant deployment. Deploy with HTTPS and a managed DB; review provider plans. Add DB backups, retention jobs, monitoring, browser E2E and real PostgreSQL CI before production use.

## Development priorities
- Add periodic jobs with a durable queue and alerting after consecutive failures.
- Add database migrations, per-account quotas, retention policy and observability.
- Add Playwright tests and OpenAPI specification.
- Run a genuine deployment smoke test against an endpoint you own.
