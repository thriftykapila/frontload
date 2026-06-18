# Cloudflare Pages — free-tier setup & tuning

Everything here is on the **$0 Free plan**. Nothing in this repo or this guide
costs money, and the tuning script (`scripts/cf-tune.mjs`) actively **refuses to
run on any paid plan**. If a setting isn't listed, assume we left it at its
default on purpose.

There are three layers, and they're configured in different places:

| Layer | Where it lives | In this repo? |
| --- | --- | --- |
| Build + output | Pages dashboard / `wrangler.toml` / `.nvmrc` | ✅ |
| Per-response headers & caching | `public/_headers`, `public/_redirects` | ✅ |
| Zone settings (Brotli, HTTP/3, …) | Cloudflare zone (dashboard or API) | ⚙️ via `scripts/cf-tune.mjs` |

---

## 1. Build settings (Pages dashboard)

When you connect the GitHub repo in **Cloudflare Pages → Create application → Pages**:

- **Framework preset:** None / Vite
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Node version:** pinned by [`.nvmrc`](.nvmrc) (`20.18.0`). Don't set
  `NODE_ENV=production` as a build variable — that makes npm skip
  `devDependencies` (Vite, Tailwind, terser) and the build fails.

[`wrangler.toml`](wrangler.toml) records the output dir so the config also lives
in the repo (and works with `wrangler pages deploy` for direct uploads). All
free.

## 2. Headers & caching (file-based, already in the repo)

[`public/_headers`](public/_headers) is copied to the deploy root and replaces
the header rules that used to live in `vercel.json` (Cloudflare Pages ignores
`vercel.json`):

- Security headers on every response (CSP, HSTS, `X-Content-Type-Options`, …).
- `/assets/*` → `immutable`, 1-year cache (Vite content-hashes these filenames).
- `/sw.js` → `no-cache` (never serve a stale service worker).
- `*.png` / `*.svg` / `*.ico` → 1-day browser cache (stable, rarely-changed art).

[`public/_redirects`](public/_redirects) is the SPA fallback
(`/* /index.html 200`). Prerendered `dist/<route>/index.html` files take
precedence, so only unknown routes fall through to the SPA shell.

Cloudflare's edge automatically serves **Brotli/Gzip** compression and **HTTP/3,
HTTP/2, TLS 1.3** for Pages — you don't toggle those for `*.pages.dev`. The zone
settings in §3 matter once you attach a **custom domain** (e.g. `frontload.app`).

## 3. Zone settings — `scripts/cf-tune.mjs` (free-tier guarded)

Once your domain is a Cloudflare zone, audit or apply the free performance
settings with one command. It first reads the zone's plan and **aborts unless
it's `free`**, then only touches a hardcoded allowlist of free settings.

```bash
# 1. Create a scoped API token: dash.cloudflare.com/profile/api-tokens
#    Permissions: Zone › Zone Settings › Edit  +  Zone › Zone › Read
# 2. Find the Zone ID: dashboard → your domain → Overview → API (right column)

export CF_API_TOKEN=...      # scoped to this one zone
export CF_ZONE_ID=...

npm run cf:check    # read-only audit — shows current vs desired, changes nothing
npm run cf:tune     # applies the free-safe settings
```

What it sets (all free): **Brotli**, **HTTP/3 (QUIC)**, **0-RTT**, **TLS 1.3**,
**Early Hints**, **Always Online**, **IP geolocation**, **Browser Cache TTL →
respect origin headers** (so our `_headers` win), and **Tiered Cache**.

### Deliberately NOT enabled

| Setting | Why not |
| --- | --- |
| **Rocket Loader** | Free, but it's legacy tech for classic scripts. It ignores / can break ES-module React apps and can cause a theme-flash on load. Leave **OFF**. |
| **Auto Minify** | Removed by Cloudflare (Aug 2024). We already minify at build time with terser, so it's moot. |
| **APO** (Automatic Platform Optimization) | $5/mo **and** WordPress-only. Not applicable. |
| **Argo Smart Routing, Polish, Mirage, Image Resizing** | Paid. |

## TL;DR

- Dashboard: build `npm run build`, output `dist`, Node from `.nvmrc`, no `NODE_ENV=production`.
- Headers/caching ship in `public/_headers` — nothing to click.
- Run `npm run cf:check` then `npm run cf:tune` to apply free zone settings; the
  script self-aborts on any non-free plan so you can't accidentally spend a cent.
