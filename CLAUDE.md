# Manna — Daily Scripture App

**Live URL:** https://62-238-41-219.sslip.io (basic auth: youaregiants / asdfasdf)
**GitHub:** https://github.com/youaregiants/manna-app
**Local:** `/Users/christopherhlee/Developer/manna`
**VPS:** `/home/platform/manna` — port 3000, systemd `manna.service`

## Stack

- **Next.js 16.2.6** (Turbopack), TypeScript, Tailwind v4 (CSS-first config)
- **React 19** — App Router, Server + Client Components
- **next-auth v5 beta** — email/password auth, JWT sessions
- **PostgreSQL** — via `pg` (node-postgres), same VPS DB as HAL API
- **Anthropic Claude Sonnet 4.6** — daily reflections + Ask chat
- **bible-api.com** — Bible text, free public domain translations
- **Stripe** — subscription billing (configured via env vars, not yet active)
- **Service Worker** — PWA offline support

## Architecture

```
app/
  page.tsx          — Server component, fetches auth session
  HomeClient.tsx    — Main page (client: language, season, reading)
  journal/          — Journal page (server + client)
  login/            — Login form (client)
  signup/           — Sign up form (client)
  api/
    daily/          — Returns today's lectionary reading + interpretation
    ask/            — Claude chat about the passage
    journal/        — Cloud journal CRUD (auth required)
    streak/         — Daily streak tracking (auth required)
    stripe/         — checkout, webhook, portal
    auth/           — NextAuth + register
    init/           — Run DB schema migration

lib/
  lectionary.ts     — Easter computus, season detection, Year A/B/C logic
  constants.ts      — Languages (9), traditions (8), translations — SAFE for client
  claude.ts         — Server-only Anthropic SDK wrapper
  bible-api.ts      — Fetches from bible-api.com
  db.ts             — PostgreSQL pool + schema migration
  auth-db.ts        — User queries

data/
  lectionary-readings.ts  — All Sunday Gospel readings for Years A, B, C

components/
  AskModal.tsx      — Sliding chat panel
  StreakBadge.tsx   — Daily streak display + celebration
  AuthButton.tsx    — Sign in / user avatar
  PremiumBanner.tsx — Upgrade upsell

auth.ts             — NextAuth config (credentials provider)
middleware.ts       — (not yet used, placeholder)
```

## Lectionary Calendar

The Catholic Lectionary follows a **3-year Sunday cycle** (A/B/C) and **2-year weekday cycle** (I/II).

- **Year A** starts Advent of years divisible by 3 (2025, 2028…) → Matthew focus
- **Year B** starts Advent 2026, 2029… → Mark focus
- **Year C** starts Advent 2024, 2027… → Luke focus

Current date May 2026 → **Year A** (Advent 2025 – Advent 2026).

Easter is calculated via Gregorian computus (`lib/lectionary.ts::computeEaster`).

## Languages Supported (9)

English, Spanish, Korean, Portuguese, Tagalog, Cebuano, Vietnamese, Chinese (Simplified), French

## Traditions Supported (8)

Catholic, Protestant, Evangelical, Presbyterian, Anglican/Episcopal, Lutheran, Eastern Orthodox, Methodist/Wesleyan

## Free vs Premium

**Free:**
- Daily passage (lectionary-based)
- AI reflection in 9 languages
- WEB, KJV, BBE translations
- Journal (localStorage, 365 days)
- Streak tracker
- Ask about this passage (free)
- Share, PWA

**Premium ($5/month — Stripe):**
- All Bible versions (NIV, ESV, NABRE, NKJV, NRSV)
- Cloud journal sync (PostgreSQL)
- Cloud streak sync
- Future: push notifications, family sharing, liturgical art packs

## Database (PostgreSQL)

Tables: `manna_users`, `manna_journal`, `manna_streaks`, `manna_prefs`

Connection: `DATABASE_URL=postgresql://platform:...@localhost/platform_db`

Run migrations: `curl https://62-238-41-219.sslip.io/api/init` (or hit it once after deploy)

## Environment Variables

```
ANTHROPIC_API_KEY=...
AUTH_SECRET=...           (generate: node -e "require('crypto').randomBytes(32).toString('base64url')")
NEXTAUTH_URL=https://62-238-41-219.sslip.io
DATABASE_URL=postgresql://platform:...@localhost/platform_db

# Stripe (get from dashboard.stripe.com — test mode is free)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID=price_...       (create a $5/mo recurring price in Stripe)
```

## Deploy

```bash
# From local Mac (rsync + remote build):
rsync -az --delete --exclude='.next' --exclude='node_modules' --exclude='.env*' \
  -e "ssh -i ~/.ssh/id_ed25519_hetzner" \
  /Users/christopherhlee/Developer/manna/ \
  platform@62.238.41.219:/home/platform/manna/
ssh -i ~/.ssh/id_ed25519_hetzner platform@62.238.41.219 \
  "cd /home/platform/manna && npm ci && npm run build && sudo systemctl restart manna"

# Via GitHub Actions (push to main → auto-deploy):
# Add MANNA_DEPLOY_KEY secret to GitHub repo settings
```

## Caddy Routing

```
/api/generate-patch  → HAL API (port 8001, bearer auth)
/api/health          → HAL API
/hal-docs*           → HAL docs (basic auth)
/*                   → Manna (port 3000, basic auth)
```

## Pending / Roadmap

- [ ] Stripe: create product + price at dashboard.stripe.com, set env vars
- [ ] GitHub Actions: add MANNA_DEPLOY_KEY secret to repo
- [ ] DB migration: hit /api/init once after first deploy with DATABASE_URL set
- [ ] Push notifications: implement VAPID keys + web-push package
- [ ] Reading history: calendar view of past saved days
- [ ] PWA icons: generate proper 192px + 512px PNG icons
- [ ] Email verification for new accounts
- [ ] "Ask" rate limiting for free users (3/day)
- [ ] Liturgical art: seasonal image packs
- [ ] Prayer intentions: daily personal prayer input
- [ ] Daily email digest option
