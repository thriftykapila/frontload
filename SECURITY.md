# Security, "DRM," and anti-scraping — an honest analysis

This document is deliberately blunt, because this topic attracts a lot of
snake-oil. The summary up front:

> **Frontload is a 100% client-side static app. Everything it shows — every
> line of code and every question — is downloaded to and executed by the
> visitor's browser. There is no server in the loop. That means there is no way
> to *prevent* a determined person from reading the code or copying the
> content. The honest goal is to (a) stop *accidental* leakage, (b) raise
> friction for *casual* copying, and (c) reserve true protection for content we
> actually move behind a server later.**

Anyone who promises real client-side DRM for HTML/JS/text is selling you
something that does not exist.

---

## 1. The threat you saw: "all the code is visible in the Sources tab"

Two different things look the same in that screenshot and it's worth separating
them:

### 1a. The StackBlitz / dev-server view (not a production leak)
When you run the project in StackBlitz (or `npm run dev`), Vite serves your
**original, unbundled source** on purpose — that's how hot-reload and debugging
work. Seeing `codingQuestions.js`, `cssChallengesMore.js`, etc. by name in the
Sources panel there is *expected* and is **not** what your deployed site looks
like. So part of what alarmed you is an artifact of the dev environment, not the
shipped product.

### 1b. The real, fixable leak: production source maps
A production build can emit `.map` files that let DevTools reconstruct your
original filenames and unminified source. That *is* a real leak, and it's the
one concrete thing worth fixing. **Fixed:** `vite.config.js` now sets
`build.sourcemap: false` explicitly, so no source maps ship. After this, a
production visitor sees only **minified, bundled, mangled** JavaScript — one big
`index-<hash>.js`, not your tidy file tree.

### 1c. What minification does and does not buy you
Minification (now `minify: 'terser'`) renames locals *and* top-level names,
strips comments and whitespace, runs multiple compress passes, drops
`console`/`debugger` calls, and inlines things. It makes the code **annoying to
lift and reuse** — variables become `a`, `t`, `e`; structure is flattened.
That's *friction*, not protection. A motivated reader with time can still
understand it. Treat minification as a speed bump, not a wall.

> We use `minify: 'terser'` with aggressive `mangle.toplevel`/`compress` for a
> bit more obfuscation than the default esbuild minifier, at the cost of a
> slightly larger toolchain. It does **not** change the fundamental fact that
> the code runs on the client, nor does it hide the prerendered page text, which
> is plain readable HTML by design (§3).

---

## 2. Why true client-side "DRM" is impossible (and what we refuse to ship)

For the browser to render the app, it must receive and execute the code and the
content. The user's machine is therefore *always* on the other end with full
control. Every "lock the page down" trick is trivially bypassed:

| "Protection" | How it's bypassed in seconds | Real cost |
| --- | --- | --- |
| Disable right-click / context menu | `Ctrl/Cmd+U`, DevTools, "View source", reader mode | Breaks legit users' copy/inspect, hurts a11y |
| Block text selection (`user-select:none`) | DevTools, disable CSS, select via DOM | Breaks screen readers, quoting, accessibility |
| DevTools detection / "you can't open this" | Open DevTools before load, disable JS, use `curl` | Cat-and-mouse, false positives, user hostility |
| Encrypt the JS bundle | The decryptor ships next to it and runs client-side | Pure theater; adds bugs |
| Watermark via canvas fingerprinting | Bots don't run your canvas; users clear it | Privacy concerns, no deterrent |

**We intentionally do _not_ implement any of the above.** They protect nothing,
they degrade accessibility and UX for the 99.9% of people who aren't copying
you, and they signal "amateur" far more than minified code does. Shipping
user-hostile theater would make the product *worse*, not safer.

---

## 3. The unavoidable tension: SEO vs. anti-scraping

This is the part most "make my site un-scrapable" requests miss. Frontload
**prerenders 549 static HTML pages and publishes a sitemap** so search engines
can index the content — that's the entire point of the SEO work. But *the same
mechanism that lets Googlebot read a page lets any scraper read it.* You cannot
simultaneously (a) be maximally discoverable in search and (b) be un-scrapable.
They are the same door.

What we *can* do is draw a polite line:

- `robots.txt` now **allows** general search crawlers (so SEO still works) and
  **disallows** known AI-training / bulk-harvest bots (GPTBot, CCBot, ClaudeBot,
  Bytespider, PerplexityBot, Amazonbot, Diffbot, …).
- This is a **request, not a fence.** Well-behaved crawlers honor it; abusive
  scrapers ignore `robots.txt` completely. Do not mistake it for enforcement.

If the content is genuinely high-value, the honest trade-off is to *not*
prerender the premium parts for SEO and instead gate them (see §5).

---

## 4. What we hardened (legitimate, shipped)

These are real improvements that don't harm users:

1. **No production source maps** — `build.sourcemap: false`. Stops original
   source/filename reconstruction in the deployed build.
2. **Aggressive minification** — `minify: 'terser'` with top-level mangling,
   multi-pass compression, and `drop_console`/`drop_debugger`. Casual-copy
   friction (a speed bump, not protection).
3. **Security headers** (host-enforced) in `vercel.json`:
   - `X-Content-Type-Options: nosniff` — no MIME sniffing.
   - `Referrer-Policy: strict-origin-when-cross-origin` — less referrer leakage.
   - `X-Frame-Options: SAMEORIGIN` — others can't iframe/clickjack the app.
   - `Strict-Transport-Security` — force HTTPS.
   - `Permissions-Policy` — disables camera/mic/geolocation/topics the app
     never uses.
   - *(These are enforced by the host. On a non-Vercel host, replicate via a
     `_headers` file or your CDN/WAF config.)*
4. **`robots.txt`** updated to wave off AI/harvest bots while keeping search
   engines (§3).

> A strict **Content-Security-Policy** was deliberately *not* force-enabled:
> the live-preview sandboxes (`srcdoc` iframes), Google Fonts, and dynamic
> `<style>` injection need a carefully tested policy, and a wrong CSP silently
> breaks the practice previews. It's a good next step — but it must be tested
> against every practice mode before shipping, not pasted in blind.

---

## 5. If you actually need to protect the content (the only real path)

Client-side hardening tops out fast. Real content protection is **architectural**
and requires a backend the current static app does not have:

1. **Move the valuable data server-side.** Keep questions/solutions in a
   database, not in the JS bundle. The client fetches only what the current
   screen needs, from an authenticated API.
2. **Require accounts + auth tokens.** No anonymous bulk access; every request
   is attributable.
3. **Rate-limit and bot-gate at the edge.** Per-IP / per-account limits, a WAF
   (Cloudflare/Vercel), and challenge pages on suspicious traffic. This is the
   *only* layer that actually slows real scrapers.
4. **Don't prerender the premium content.** Index marketing/landing pages for
   SEO; keep the paid material behind the API so it isn't in any crawlable HTML.
5. **Per-user watermarking.** Stamp responses with an invisible per-account
   marker so leaked content is traceable to the leaker (a deterrent, since you
   can revoke them).
6. **Serve drills as opaque challenges.** Send the test harness/expected output
   from the server and grade server-side, so the "answer" never fully lands on
   the client.

None of these are free, and most only make sense once there's something premium
worth gating. For a free, open, SEO-driven study site, the pragmatic posture is:
**accept that public content is public, ship the no-source-map + headers +
robots hardening above, and skip the theater.**

---

## TL;DR

- The dev/StackBlitz "all my files are visible" view ≠ production. Built output
  is minified and (now) ships **no source maps**.
- You **cannot** DRM a client-side web app. We refuse to ship right-click /
  selection / DevTools blocking because it's bypassable theater that hurts real
  users.
- SEO and "un-scrapable" are mutually exclusive — they're the same door. We keep
  search crawlers, wave off AI/harvest bots (a request, not a fence).
- Real protection = server-side data + auth + rate limiting + watermarking,
  which needs a backend. That's a deliberate next step, not a config flag.
