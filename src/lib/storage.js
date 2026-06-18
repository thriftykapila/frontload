// Centralised storage ownership, schema-version stamping, a migration seam, and
// import validation. Frontload keeps everything on-device; these helpers make
// returning-user upgrades and progress import/export robust instead of silently
// losing data when a stored shape changes between releases.

const SCHEMA_KEY = 'ffm_schema_v';
export const SCHEMA_VERSION = 1;

// Every localStorage key Frontload owns. Export, import and "erase all" operate
// strictly on this set so a foreign or tampered file can never inject other keys.
export const KNOWN_KEYS = [
  'ffm_plan_v1',
  'ffm_profile_v1',
  'ffm_settings_v1',
  'ffm_theme',
  'ffm_learn_mode',
  'ffm_onboarded_v1',
];

// Keys whose stored value must be a JSON object — used to sanity-check imports.
const JSON_KEYS = ['ffm_plan_v1', 'ffm_profile_v1', 'ffm_settings_v1'];

function readSchemaVersion() {
  try {
    return parseInt(localStorage.getItem(SCHEMA_KEY) || '0', 10) || 0;
  } catch (e) {
    return 0;
  }
}

// Ordered migrations: MIGRATIONS[n] upgrades on-device data from version n to
// n+1. There are no breaking changes yet (v1 is the baseline), but the seam is
// in place so future shape changes append a migration here instead of bumping a
// key name and dropping the user's progress.
const MIGRATIONS = [
  // 0 -> 1: baseline. Existing keys are already in their v1 shape.
  function toV1() {},
];

// Run any pending migrations once on boot, then stamp the current version.
// Best-effort: if storage is unavailable, defensive reads elsewhere still apply.
export function runMigrations() {
  if (typeof localStorage === 'undefined') return;
  const from = readSchemaVersion();
  if (from >= SCHEMA_VERSION) return;
  try {
    for (let v = from; v < SCHEMA_VERSION; v++) {
      const fn = MIGRATIONS[v];
      if (typeof fn === 'function') fn();
    }
    localStorage.setItem(SCHEMA_KEY, String(SCHEMA_VERSION));
  } catch (e) {
    /* storage unavailable — skip silently */
  }
}

// Validate a parsed export envelope before importing.
// Returns { ok: true, data } with only owned, well-formed keys, or { ok: false, error }.
export function validateImport(parsed) {
  if (!parsed || typeof parsed !== 'object') return { ok: false, error: 'That file is not valid Frontload data.' };
  if (parsed.app !== 'frontload') return { ok: false, error: 'That file is not a Frontload export.' };
  const data = parsed.data;
  if (!data || typeof data !== 'object') return { ok: false, error: 'The export is missing its data.' };

  const clean = {};
  for (const k of KNOWN_KEYS) {
    if (data[k] == null) continue;
    const val = data[k];
    if (typeof val !== 'string') return { ok: false, error: 'The export is corrupted (bad value for ' + k + ').' };
    if (JSON_KEYS.includes(k)) {
      try {
        JSON.parse(val);
      } catch (e) {
        return { ok: false, error: 'The export is corrupted (bad value for ' + k + ').' };
      }
    }
    clean[k] = val;
  }
  if (Object.keys(clean).length === 0) return { ok: false, error: 'The export contains no Frontload data.' };
  return { ok: true, data: clean };
}

// Write validated import data, replacing only owned keys, then stamp the version.
export function applyImport(clean) {
  for (const k of KNOWN_KEYS) {
    try {
      if (clean[k] != null) localStorage.setItem(k, clean[k]);
    } catch (e) {
      /* ignore individual write failures (e.g. quota) */
    }
  }
  try {
    localStorage.setItem(SCHEMA_KEY, String(SCHEMA_VERSION));
  } catch (e) {
    /* ignore */
  }
}
