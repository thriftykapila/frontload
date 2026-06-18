import { useEffect } from 'react';
import { applyHead, resetHead } from '../lib/seo.js';

const PAGES = {
  about: {
    title: 'About Frontload',
    desc: 'About Frontload — a free, self-contained prep environment for senior frontend interviews.',
    body: [
      ['p', 'Frontload is a free, self-contained study and practice environment for senior frontend interviews. It pulls together a guided roadmap, a learning guide, eleven practice modes, and an adaptive plan so you can go from studying a concept to drilling it to measuring your readiness — without juggling a dozen tools or guessing what to work on next.'],
      ['p', 'It runs entirely in your browser. Your progress is stored locally on your device; there are no accounts and no servers collecting your data. The whole app is yours to use, share, and learn from.'],
      ['p', 'It covers the breadth of a modern senior loop: HTML, CSS, JavaScript, TypeScript, React, performance, web security, testing, and frontend system design, plus behavioral and trade-off practice that senior rounds lean on heavily.'],
    ],
  },
  contact: {
    title: 'Contact',
    desc: 'Get in touch with Frontload — feedback, corrections, and suggestions welcome.',
    body: [
      ['p', 'Feedback, corrections, and suggestions are genuinely welcome — they are how the content improves.'],
      ['p', 'For anything about the content, a bug, or an idea for a new practice mode or article, reach out at hello@frontload.app.'],
      ['p', 'If you spotted a technical inaccuracy in a question, explanation, or solution, please include the specific item so it can be fixed quickly.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    desc: 'Frontload privacy policy — what is stored (only local data on your device) and what is not.',
    body: [
      ['h', 'The short version'],
      ['p', 'Frontload does not collect, transmit, or sell your personal data. There are no accounts, no tracking pixels, and no analytics that identify you.'],
      ['h', 'What is stored'],
      ['p', 'Your progress — completed roadmap topics, practice attempts, streaks, quiz history, saved code, and preferences like theme — is stored in your browser\u2019s local storage, on your device only. It never leaves your machine. Clearing your browser data will erase it.'],
      ['h', 'Third parties'],
      ['p', 'The app loads web fonts from Google Fonts and, for live code previews, loads React and Babel from a public CDN. These providers may receive standard request information (such as your IP address) as part of serving those files. No other third-party services are used.'],
      ['h', 'Changes'],
      ['p', 'If this policy changes, the updated version will be posted on this page.'],
    ],
  },
  notfound: {
    title: 'Page not found',
    desc: 'The page you are looking for could not be found.',
    noindex: true,
    body: [
      ['p', 'Sorry, we couldn\u2019t find that page. It may have moved, or the link may be incorrect.'],
      ['p', 'Try the Learn, Practice or Plan tabs above, or browse the Articles from the footer.'],
    ],
  },
};

export default function StaticPage({ page }) {
  const p = PAGES[page] || PAGES.about;
  useEffect(() => {
    applyHead({ title: p.title, description: p.desc, path: '/' + page, robots: p.noindex ? 'noindex, follow' : undefined });
    window.scrollTo(0, 0);
    return () => resetHead();
  }, [page, p.title, p.desc, p.noindex]);

  return (
    <div className="mx-auto max-w-reading px-4 pb-16 pt-6">
      <h1 className="mb-5 font-display text-3xl font-semibold text-ink sm:text-4xl">{p.title}</h1>
      <div className="text-[15px]">
        {p.body.map(([t, v], i) =>
          t === 'h' ? (
            <h2 key={i} className="mb-2 mt-6 font-display text-lg font-semibold text-ink">{v}</h2>
          ) : (
            <p key={i} className="mb-4 leading-relaxed text-inksoft">{v}</p>
          )
        )}
      </div>
    </div>
  );
}

export function Footer({ onNavigate }) {
  const year = new Date().getFullYear();
  const link = (view, label) => (
    <button onClick={() => onNavigate(view)} className="text-inksoft transition hover:text-ink">{label}</button>
  );
  return (
    <footer className="mt-10 border-t border-line">
      <div className="mx-auto flex max-w-wide flex-col items-center gap-3 px-4 py-6 text-[13px] sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-inkfaint">
          <img src="/favicon.svg" alt="" width="18" height="18" className="rounded" />
          <div className="leading-tight">
            <span className="block">Frontload · {year}</span>
            <span className="block font-mono text-[11px] text-inkfaint/70">Version 1.1</span>
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
          {link('articles', 'Articles')}
          {link('library', 'Library')}
          {link('about', 'About')}
          {link('contact', 'Contact')}
          {link('privacy', 'Privacy')}
        </nav>
      </div>
    </footer>
  );
}
