import { useProgress } from '../context/ProgressContext.jsx';
import Flame, { milestoneProgress } from './Flame.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import NavMenu from './NavMenu.jsx';

// Small inline icons for the dropdown rows (kept tiny + monochrome).
const I = {
  browse: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="4" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.8"/><rect x="4" y="11" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.8"/><rect x="4" y="18" width="10" height="2.5" rx="1" stroke="currentColor" strokeWidth="1.8"/></svg>,
  modes: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 6l-4 6 4 6M16 6l4 6-4 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  mock: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.8"/><path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  companies: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="4" y="8" width="16" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><path d="M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" stroke="currentColor" strokeWidth="1.8"/></svg>,
  articles: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M8 9h7M8 13h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  resources: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 6a2 2 0 0 1 2-2h5v16H6a2 2 0 0 1-2-2zM20 6a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 0 2-2z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>,
  roadmap: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="6" cy="7" r="2" stroke="currentColor" strokeWidth="1.8"/><circle cx="18" cy="17" r="2" stroke="currentColor" strokeWidth="1.8"/><path d="M6 9v4a3 3 0 0 0 3 3h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  library: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 5v14M9 5v14M14 6l4 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  settings: <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>,
};

export default function AppBar({ view, onChange }) {
  const progress = useProgress();
  const streak = (progress && progress.streak && progress.streak.current) || 0;
  const checkedIn = progress && progress.checkedInToday;

  const FORMAT_DOT = { coding: 'bg-amber', quiz: 'bg-amber', output: 'bg-amber', ui: 'bg-teal', css: 'bg-violet', debug: 'bg-rose', design: 'bg-teal', behavioral: 'bg-amber', tradeoff: 'bg-violet', perf: 'bg-rose', mock: 'bg-amber', flashcards: 'bg-teal' };
  const allModes = [
    { key: 'm-coding', mode: 'coding', label: 'Coding Drills', desc: 'Implement functions, run tests' },
    { key: 'm-quiz', mode: 'quiz', label: 'MCQ Quiz', desc: 'Rapid concept checks' },
    { key: 'm-flashcards', mode: 'flashcards', label: 'Flashcards', desc: 'Recall drills with self-rating' },
    { key: 'm-output', mode: 'output', label: 'Guess the Output', desc: 'Predict what logs' },
    { key: 'm-ui', mode: 'ui', label: 'UI Build', desc: 'Build components to spec' },
    { key: 'm-css', mode: 'css', label: 'CSS Challenge', desc: 'Recreate the target visually' },
    { key: 'm-design', mode: 'design', label: 'System Design', desc: 'Architect front-end systems' },
    { key: 'm-debug', mode: 'debug', label: 'Debug', desc: 'Find and fix the bug' },
    { key: 'm-tradeoff', mode: 'tradeoff', label: 'Tradeoffs', desc: 'Defend a technical choice' },
    { key: 'm-perf', mode: 'perf', label: 'Performance Lab', desc: 'Diagnose & speed things up' },
    { key: 'm-behavioral', mode: 'behavioral', label: 'Behavioral', desc: 'STAR-style stories' },
  ].map((m) => ({ ...m, dot: FORMAT_DOT[m.mode] }));

  const learnItems = [
    { key: 'l-regular', learnMode: 'regular', label: 'Regular guide', desc: 'The full written walkthrough', icon: I.articles },
    { key: 'l-advanced', learnMode: 'advanced', label: 'Advanced', desc: 'Senior depth & edge cases', icon: I.resources },
    { key: 'l-roadmap', learnMode: 'roadmap', label: 'Roadmap', desc: 'A sequenced study path', icon: I.roadmap },
    { key: 'l-cheats', learnMode: 'cheats', label: 'Cheats', desc: 'Shorthands & quick reference', icon: I.library },
  ];
  const practiceItems = [
    { key: 'browse', view: 'browse', label: 'Browse questions', desc: 'Search & filter every problem', icon: I.browse, current: view === 'browse' },
    { key: 'practice', view: 'practice', label: 'Practice modes', desc: 'Drills, quizzes, builds & more', icon: I.modes, current: view === 'practice', submenu: allModes },
    { key: 'mock', view: 'practice', mode: 'mock', label: 'Mock interview', desc: 'Timed, mixed-format round', icon: I.mock },
  ];
  const moreItems = [
    { key: 'dashboard', view: 'dashboard', label: 'Dashboard', desc: 'Your personalised home', icon: I.browse, current: view === 'dashboard' },
    { key: 'companies', view: 'companies', label: 'Company focus', desc: 'What top teams actually ask', icon: I.companies, current: view === 'companies' },
    { key: 'articles', view: 'articles', label: 'Articles', desc: 'Deep-dives on senior topics', icon: I.articles, current: view === 'articles' },
    { key: 'resources', view: 'resources', label: 'Resources', desc: 'Curated links & references', icon: I.resources, current: view === 'resources' },
    { key: 'library', view: 'library', label: 'Content library', desc: 'Every concept, indexed', icon: I.library, current: view === 'library' },
    { key: 'settings', view: 'settings', label: 'Settings', desc: 'Preferences & your data', icon: I.settings, current: view === 'settings' },
  ];

  const handleSelect = (it) => {
    if (it.learnMode) { onChange('learn'); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:learn-mode', { detail: { mode: it.learnMode } }))); return; }
    if (it.special === 'roadmap') { window.dispatchEvent(new CustomEvent('ffm:nav-roadmap')); onChange('learn'); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent('ffm:learn-roadmap'))); return; }
    if (it.mode) { window.dispatchEvent(new CustomEvent('ffm:nav-practice', { detail: { mode: it.mode } })); onChange(it.view || 'practice'); return; }
    onChange(it.view);
  };

  const practiceActive = view === 'practice' || view === 'browse';
  const moreActive = ['dashboard', 'companies', 'articles', 'resources', 'library', 'settings'].includes(view);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-wide flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
        <button onClick={() => onChange('home')} className="order-1 mr-1 flex shrink-0 items-center gap-2" aria-label="Frontload home">
          <img src="/logo.svg" alt="" width="26" height="26" className="rounded-md" />
          <span className="font-display text-base font-semibold tracking-tight text-ink sm:text-lg">Frontload</span>
        </button>

        <div className="order-2 ml-auto flex shrink-0 items-center gap-2 sm:order-3">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('ffm:search'))}
            title="Search everything (⌘K / Ctrl-K)"
            aria-label="Search"
            className="flex items-center gap-2 rounded-full border border-line bg-bg2 py-1.5 pl-2.5 pr-2 text-inksoft transition hover:border-amber/40 hover:text-ink"
          >
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><path d="M20 20l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            <kbd className="hidden rounded border border-line px-1 py-0.5 text-[10px] text-inkfaint sm:block">⌘K</kbd>
          </button>
          <button
            onClick={() => onChange('plan')}
            title={checkedIn ? 'Checked in today' : 'Keep your streak alive — check in'}
            aria-label={'Daily streak: ' + streak + ' ' + (streak === 1 ? 'day' : 'days') + (checkedIn ? ', checked in today' : ', not checked in today') + '. Go to Plan.'}
            className="flex items-center gap-1 rounded-full border border-line bg-bg2 py-1 pl-1 pr-2.5 transition hover:border-amber/40"
          >
            <Flame size={20} dim={streak === 0} pulse={streak > 0} ring={streak > 0 ? milestoneProgress(streak).progress : null} />
            <span aria-hidden="true" className="font-display text-sm font-semibold text-amber">{streak}</span>
          </button>
          <ThemeToggle />
        </div>

        {/* Primary nav — grouped with dropdowns. Hidden on mobile (bottom nav handles it). */}
        <nav aria-label="Primary" className="order-3 hidden w-full sm:order-2 sm:block sm:w-auto lg:block">
          <div className="flex w-max items-center gap-1 rounded-full border border-line bg-bg2 p-1">
            <NavMenu label="Learn" active={view === 'learn'} items={learnItems} onSelect={handleSelect} />
            <NavMenu label="Practice" active={practiceActive} items={practiceItems} onSelect={handleSelect} />
            <button
              onClick={() => onChange('plan')}
              aria-current={view === 'plan' ? 'page' : undefined}
              className={'whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition sm:px-4 ' + (view === 'plan' ? 'bg-amber text-bg' : 'text-inksoft hover:text-ink')}
            >
              Plan
            </button>
            <NavMenu label="More" active={moreActive} items={moreItems} onSelect={handleSelect} />
          </div>
        </nav>
      </div>
    </header>
  );
}
