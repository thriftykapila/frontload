import { useState } from 'react';
import { TIMELINES, LEVELS, readProfile, saveProfile } from '../lib/profile.js';
import { readSettings, writeSettings, applySettings, readTheme, DEFAULTS, ACCENTS } from '../lib/settings.js';
import { companies } from '../data/companies.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useConfirm } from '../context/ConfirmContext.jsx';
import { KNOWN_KEYS, validateImport, applyImport } from '../lib/storage.js';

// Settings hub. Two stores back this page: the onboarding *profile*
// (timeline / level / target companies) and behavioural *settings* (appearance,
// study, data). Changes persist immediately and, where they affect other live
// components (theme, guide track, reduced motion), are broadcast via events.
const STORAGE_KEYS = KNOWN_KEYS;

export default function Settings({ onNavigate }) {
  const progress = useProgress();
  const toast = useToast();
  const confirm = useConfirm();

  const [profile, setProfile] = useState(() => readProfile() || { timeline: 'week', level: 'senior', companies: [], track: 'regular' });
  const [settings, setSettings] = useState(readSettings);
  const [theme, setTheme] = useState(readTheme);
  const [importErr, setImportErr] = useState('');

  // --- profile ---
  const patchProfile = (patch) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    saveProfile(next);
  };
  const toggleCompany = (id) => {
    const has = (profile.companies || []).includes(id);
    patchProfile({ companies: has ? profile.companies.filter((c) => c !== id) : [...(profile.companies || []), id] });
  };
  const setTrack = (track) => {
    patchProfile({ track });
    try { localStorage.setItem('ffm_learn_mode', track); } catch (e) { /* ignore */ }
    window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: track } }));
    toast('Guide track set to ' + track, 'success');
  };

  // --- settings ---
  const patchSettings = (patch) => {
    const next = writeSettings(patch);
    setSettings(next);
    applySettings(next);
  };
  const setThemeTo = (t) => {
    setTheme(t);
    window.dispatchEvent(new CustomEvent('ffm:set-theme', { detail: { theme: t } }));
  };

  // --- data ---
  const replayOnboarding = () => {
    try { localStorage.removeItem('ffm_onboarded_v1'); } catch (e) { /* ignore */ }
    window.dispatchEvent(new CustomEvent('ffm:replay-onboarding'));
  };
  const exportData = () => {
    const dump = {};
    for (const k of STORAGE_KEYS) { try { const v = localStorage.getItem(k); if (v != null) dump[k] = v; } catch (e) { /* ignore */ } }
    const blob = new Blob([JSON.stringify({ app: 'frontload', version: 1, exportedAt: new Date().toISOString(), data: dump }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'frontload-progress.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Progress exported', 'success');
  };
  const importData = (file) => {
    setImportErr('');
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const { ok, data, error } = validateImport(parsed);
        if (!ok) { setImportErr(error); return; }
        applyImport(data);
        toast('Progress imported — reloading…', 'success');
        setTimeout(() => window.location.reload(), 600);
      } catch (e) {
        setImportErr('Could not import that file. Make sure it’s a Frontload export.');
      }
    };
    reader.onerror = () => setImportErr('Could not read that file.');
    reader.readAsText(file);
  };
  const resetProgress = async () => {
    const ok = await confirm({ title: 'Reset all progress?', message: 'This clears your streak, review history, and solved status. Your profile and settings are kept. This cannot be undone.', confirmText: 'Reset progress' });
    if (ok) { progress.reset(); toast('Progress reset', 'info'); }
  };
  const resetEverything = async () => {
    const ok = await confirm({ title: 'Erase everything?', message: 'This wipes all progress, your profile, and all settings — a clean slate. This cannot be undone.', confirmText: 'Erase all data' });
    if (!ok) return;
    for (const k of STORAGE_KEYS) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
    toast('All data erased — reloading…', 'info');
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="mx-auto max-w-reading px-4 py-6 lg:py-8">
      <div className="mb-6">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-teal">Settings</div>
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Your preferences</h1>
        <p className="mt-2 text-sm text-inksoft">Everything here is stored only on this device. Nothing is sent anywhere.</p>
      </div>

      {/* ---- Prep profile ---- */}
      <Section title="Your prep" desc="Set during onboarding — tunes your dashboard, guide depth, and company shortcuts.">
        <Field label="Interview timeline">
          <Segmented options={TIMELINES.map((t) => [t.id, t.label])} value={profile.timeline} onChange={(v) => patchProfile({ timeline: v })} />
        </Field>
        <Field label="Target level">
          <Segmented options={LEVELS.map((l) => [l.id, l.label])} value={profile.level} onChange={(v) => patchProfile({ level: v })} />
        </Field>
        <Field label="Target companies">
          <div className="flex flex-wrap gap-2">
            {companies.map((c) => {
              const on = (profile.companies || []).includes(c.id);
              return (
                <button key={c.id} onClick={() => toggleCompany(c.id)} aria-pressed={on}
                  className={'rounded-full border px-3 py-1.5 text-sm transition ' + (on ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg3 text-inksoft hover:text-ink')}>
                  {c.name}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Re-run the setup walkthrough">
          <button onClick={replayOnboarding} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-ink transition hover:bg-bg4">Replay onboarding</button>
        </Field>
      </Section>

      {/* ---- Study ---- */}
      <Section title="Study" desc="How the guide and the spaced-repetition review behave.">
        <Field label="Guide track">
          <Segmented options={[['regular', 'Regular'], ['advanced', 'Advanced']]} value={profile.track || 'regular'} onChange={setTrack} />
        </Field>
        <Field label="New questions per review session" hint={'How many unseen items the review queue introduces at once (default ' + DEFAULTS.newPerDay + ').'}>
          <Stepper value={settings.newPerDay} min={2} max={20} onChange={(v) => patchSettings({ newPerDay: v })} />
        </Field>
      </Section>

      {/* ---- Appearance ---- */}
      <Section title="Appearance" desc="Look, feel, and the code editor defaults.">
        <Field label="Theme">
          <Segmented options={[['dark', 'Dark'], ['light', 'Light']]} value={theme} onChange={setThemeTo} />
        </Field>
        <Field label="Accent colour" hint="Re-skins the highlight colour across the app — works in both light and dark." stack>
          <div className="flex flex-wrap gap-2 pt-1">
            {ACCENTS.map((a) => {
              const on = (settings.accent || 'amber') === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => patchSettings({ accent: a.id })}
                  aria-pressed={on}
                  title={a.label}
                  className={'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition ' + (on ? 'border-amber/60 bg-amber/15 text-amber' : 'border-line bg-bg3 text-inksoft hover:text-ink')}
                >
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-inset ring-black/10" style={{ background: a.swatch }} aria-hidden="true" />
                  {a.label}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Editor font size" hint={settings.editorFontSize + 'px'}>
          <Stepper value={settings.editorFontSize} min={11} max={20} onChange={(v) => patchSettings({ editorFontSize: v })} />
        </Field>
        <Field label="Reduce motion" hint="Minimise animations and transitions across the app.">
          <Toggle on={settings.reduceMotion} onChange={(v) => patchSettings({ reduceMotion: v })} />
        </Field>
        <Field label="Celebration effects" hint="Confetti and flourishes when you solve something.">
          <Toggle on={settings.confetti} onChange={(v) => patchSettings({ confetti: v })} />
        </Field>
      </Section>

      {/* ---- Data ---- */}
      <Section title="Your data" desc="All progress lives in this browser. Back it up or move it between devices.">
        <Field label="Back up or transfer">
          <div className="flex flex-wrap gap-2">
            <button onClick={exportData} className="rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-ink transition hover:bg-bg4">Export progress</button>
            <label className="cursor-pointer rounded-lg border border-line bg-bg3 px-4 py-2 text-sm text-ink transition hover:bg-bg4">
              Import progress
              <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) importData(f); e.target.value = ''; }} />
            </label>
          </div>
          {importErr && <p className="mt-2 text-xs text-rose">{importErr}</p>}
        </Field>
        <Field label="Danger zone">
          <div className="flex flex-wrap gap-2">
            <button onClick={resetProgress} className="rounded-lg border border-rose/40 bg-rose/10 px-4 py-2 text-sm text-rose transition hover:bg-rose/15">Reset progress</button>
            <button onClick={resetEverything} className="rounded-lg border border-rose/40 bg-rose/10 px-4 py-2 text-sm text-rose transition hover:bg-rose/15">Erase everything</button>
          </div>
        </Field>
      </Section>
    </div>
  );
}

function Section({ title, desc, children }) {
  return (
    <section className="mb-5 rounded-2xl border border-line bg-bg2 p-5">
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      {desc && <p className="mb-4 mt-0.5 text-xs text-inkfaint">{desc}</p>}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, hint, children, stack }) {
  return (
    <div className={'flex flex-col gap-2 border-t border-line pt-4 first:border-0 first:pt-0 ' + (stack ? '' : 'sm:flex-row sm:items-center sm:justify-between')}>
      <div className="min-w-0">
        <div className="text-sm font-medium text-ink">{label}</div>
        {hint && <div className="text-xs text-inkfaint">{hint}</div>}
      </div>
      <div className={stack ? '' : 'shrink-0'}>{children}</div>
    </div>
  );
}

function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={value === v}
          className={'rounded-md px-3 py-1.5 text-sm font-medium transition ' + (value === v ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Stepper({ value, min, max, onChange }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-line bg-bg px-1.5 py-1">
      <button onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease" className="grid h-7 w-7 place-items-center rounded text-inksoft hover:text-ink disabled:opacity-40">−</button>
      <span className="w-8 text-center font-mono text-sm text-ink">{value}</span>
      <button onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase" className="grid h-7 w-7 place-items-center rounded text-inksoft hover:text-ink disabled:opacity-40">+</button>
    </div>
  );
}

function Toggle({ on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} role="switch" aria-checked={on}
      className={'relative h-6 w-11 rounded-full transition ' + (on ? 'bg-amber' : 'bg-bg4')}>
      <span className={'absolute top-0.5 h-5 w-5 rounded-full bg-bg transition ' + (on ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}
