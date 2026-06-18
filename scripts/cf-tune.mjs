#!/usr/bin/env node
// Cloudflare zone tuner — FREE TIER ONLY.
//
// Applies (or audits, with --check) a hand-picked set of performance settings
// that are all available on Cloudflare's $0 Free plan. It refuses to run against
// any non-free plan, and only ever touches the allowlist below — so it cannot
// flip on a paid feature and surprise you with a bill.
//
// Usage:
//   CF_API_TOKEN=xxx CF_ZONE_ID=yyy node scripts/cf-tune.mjs --check   # read-only audit
//   CF_API_TOKEN=xxx CF_ZONE_ID=yyy node scripts/cf-tune.mjs --apply   # write free-safe settings
//
// (Or: npm run cf:check  /  npm run cf:tune)
//
// API token: create at https://dash.cloudflare.com/profile/api-tokens with
//   Zone › Zone Settings › Edit  AND  Zone › Zone › Read   — scoped to this zone.
// Zone ID: dashboard → your domain → Overview → API section (right column).

const API = 'https://api.cloudflare.com/client/v4';
const TOKEN = process.env.CF_API_TOKEN;
const ZONE = process.env.CF_ZONE_ID;
const mode = process.argv.includes('--apply') ? 'apply' : 'check';

// Every entry is free on the Cloudflare Free plan. Nothing paid is listed, by
// design — see CLOUDFLARE.md for the paid features we deliberately skip.
const SETTINGS = [
  { key: 'brotli',            value: 'on', label: 'Brotli compression' },
  { key: 'http3',             value: 'on', label: 'HTTP/3 (QUIC)' },
  { key: '0rtt',              value: 'on', label: '0-RTT connection resumption' },
  { key: 'tls_1_3',           value: 'on', label: 'TLS 1.3' },
  { key: 'early_hints',       value: 'on', label: 'Early Hints (103)' },
  { key: 'always_online',     value: 'on', label: 'Always Online' },
  { key: 'ip_geolocation',    value: 'on', label: 'IP geolocation header' },
  { key: 'browser_cache_ttl', value: 0,    label: 'Browser Cache TTL -> respect origin headers' },
];

const pad = (s) => String(s).padEnd(42);

function die(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

if (!TOKEN || !ZONE) {
  die(
    'Set CF_API_TOKEN and CF_ZONE_ID environment variables first.\n' +
    '  Token: dash.cloudflare.com/profile/api-tokens (Zone Settings: Edit + Zone: Read)\n' +
    '  Zone ID: dashboard -> your domain -> Overview -> API section',
  );
}

async function cf(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!json.success) {
    const err = (json.errors || []).map((e) => `${e.code} ${e.message}`).join('; ') || `HTTP ${res.status}`;
    throw new Error(err);
  }
  return json.result;
}

async function main() {
  // --- Free-tier gate: refuse to touch anything unless this zone is Free. ---
  let zone;
  try {
    zone = await cf(`/zones/${ZONE}`);
  } catch (e) {
    die(`Could not read zone ${ZONE}: ${e.message}`);
  }
  const planId = zone.plan?.legacy_id || 'unknown';
  console.log(`\nZone: ${zone.name}`);
  console.log(`Plan: ${zone.plan?.name} (${planId})`);

  if (planId !== 'free') {
    die(
      `This zone is NOT on the Free plan (got "${planId}"). Aborting so nothing\n` +
      '  paid can be touched. This script is intentionally free-tier only.',
    );
  }
  console.log('✓ Free plan confirmed — only $0 settings will be touched.');
  console.log(`Mode: ${mode === 'apply' ? 'APPLY (writing changes)' : 'CHECK (read-only audit)'}\n`);

  let changed = 0;
  let failed = 0;

  for (const s of SETTINGS) {
    try {
      const current = await cf(`/zones/${ZONE}/settings/${s.key}`);
      const cur = current.value;
      const editable = current.editable !== false;
      const ok = String(cur) === String(s.value);

      if (mode === 'check') {
        console.log(`${ok ? '✓' : '•'} ${pad(s.label)} now=${cur}${ok ? '' : `  -> want=${s.value}`}${editable ? '' : '  (locked)'}`);
        continue;
      }
      if (ok) {
        console.log(`✓ ${pad(s.label)} already ${cur}`);
        continue;
      }
      if (!editable) {
        console.log(`- ${pad(s.label)} not editable on this zone, skipped`);
        continue;
      }
      await cf(`/zones/${ZONE}/settings/${s.key}`, { method: 'PATCH', body: JSON.stringify({ value: s.value }) });
      console.log(`✔ ${pad(s.label)} ${cur} -> ${s.value}`);
      changed++;
    } catch (e) {
      console.log(`✖ ${pad(s.label)} ${e.message}`);
      failed++;
    }
  }

  // Tiered Cache lives on a different endpoint; also free on the Free plan.
  try {
    const tc = await cf(`/zones/${ZONE}/argo/tiered_caching`);
    if (mode === 'check') {
      console.log(`${tc.value === 'on' ? '✓' : '•'} ${pad('Tiered Cache')} now=${tc.value}${tc.value === 'on' ? '' : '  -> want=on'}`);
    } else if (tc.value !== 'on') {
      await cf(`/zones/${ZONE}/argo/tiered_caching`, { method: 'PATCH', body: JSON.stringify({ value: 'on' }) });
      console.log(`✔ ${pad('Tiered Cache')} ${tc.value} -> on`);
      changed++;
    } else {
      console.log(`✓ ${pad('Tiered Cache')} already on`);
    }
  } catch (e) {
    console.log(`- ${pad('Tiered Cache')} unavailable (${e.message})`);
  }

  console.log('\nDeliberately NOT touched (see CLOUDFLARE.md):');
  console.log('  - Rocket Loader: free, but no benefit and can break this ES-module React SPA -> leave OFF');
  console.log('  - Auto Minify:   removed by Cloudflare (Aug 2024); we already minify in the build');
  console.log('  - APO:           $5/mo and WordPress-only -> not applicable');
  console.log('  - Argo Smart Routing / Polish / Mirage / Image Resizing: paid');

  if (mode === 'apply') console.log(`\nDone. ${changed} changed, ${failed} failed.`);
  else console.log('\nRead-only check complete. Re-run with --apply to write the "-> want" values.');
}

main().catch((e) => die(e.message));
