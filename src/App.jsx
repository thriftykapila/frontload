import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import AppBar from './components/AppBar.jsx';
import BottomNav from './components/BottomNav.jsx';
import MoreSheet from './components/MoreSheet.jsx';
import ViewSkeleton from './components/ViewSkeleton.jsx';
import Onboarding from './components/Onboarding.jsx';
import { hasOnboarded } from './lib/profile.js';
import { applySettings } from './lib/settings.js';
import Learn from './components/Learn.jsx';
import Home from './components/Home.jsx';
import { Footer } from './components/StaticPage.jsx';
import { ProgressProvider } from './context/ProgressContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ConfirmProvider } from './context/ConfirmContext.jsx';
import ShortcutOverlay from './components/ShortcutOverlay.jsx';
import Spotlight from './components/Spotlight.jsx';
import { resetHead } from './lib/seo.js';
import { announce } from './lib/a11y.js';
import { lazyWithRetry } from './lib/lazyWithRetry.js';
import { TAB_VIEWS, STATIC_VIEWS, pathFor, parseLocation } from './lib/router.js';

// Non-landing views are code-split so the initial bundle (shell + Learn) stays
// small; each loads on demand the first time its tab is opened.
const Practice = lazyWithRetry(() => import('./components/practice/Practice.jsx'));
const Browse = lazyWithRetry(() => import('./components/Browse.jsx'));
const Dashboard = lazyWithRetry(() => import('./components/Dashboard.jsx'));
const Settings = lazyWithRetry(() => import('./components/Settings.jsx'));
const Resources = lazyWithRetry(() => import('./components/Resources.jsx'));
const Plan = lazyWithRetry(() => import('./components/Plan.jsx'));
const Companies = lazyWithRetry(() => import('./components/Companies.jsx'));
const Articles = lazyWithRetry(() => import('./components/Articles.jsx'));
const JsTutorial = lazyWithRetry(() => import('./components/learn/JsTutorial.jsx'));
const ContentLibrary = lazyWithRetry(() => import('./components/ContentLibrary.jsx'));
const StaticPage = lazyWithRetry(() => import('./components/StaticPage.jsx'));

export default function App() {
  const [view, setView] = useState('home');
  const [pending, setPending] = useState(null);
  const [practiceIntent, setPracticeIntent] = useState(null);
  const [articleSlug, setArticleSlug] = useState(null);
  const [lessonSlug, setLessonSlug] = useState(null);
  const [reactSlug, setReactSlug] = useState(null);
  const [reactLessonSlug, setReactLessonSlug] = useState(null);
  const [reactSection, setReactSection] = useState('lessons');
  const [tutorialTab, setTutorialTab] = useState('js');
  const [libRoute, setLibRoute] = useState({ type: 'library' });
  const [moreOpen, setMoreOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const internalNav = useRef(false);

  const apply = useCallback((t) => {
    if (!t) return;
    if (t.type === 'learn') { setView('learn'); setPending(t.anchor ? { anchor: t.anchor, nonce: Date.now() } : null); }
    else if (t.type === 'practice') { setView('practice'); setPracticeIntent({ mode: t.mode, refId: t.refId, nonce: Date.now() }); }
    else if (t.type === 'article') { setView('articles'); setArticleSlug(t.slug || null); }
    else if (t.type === 'lesson') { setView('lessons'); setLessonSlug(t.slug || null); setReactSlug(null); setReactLessonSlug(null); setTutorialTab('js'); }
    else if (t.type === 'reactq') { setView('lessons'); setReactSlug(t.slug || null); setLessonSlug(null); setReactLessonSlug(null); setTutorialTab('react'); setReactSection('questions'); }
    else if (t.type === 'reactlesson') { setView('lessons'); setReactLessonSlug(t.slug || null); setLessonSlug(null); setReactSlug(null); setTutorialTab('react'); setReactSection('lessons'); }
    else if (t.type === 'library') { setView('library'); setLibRoute({ type: 'library' }); }
    else if (t.type === 'content') { setView('library'); setLibRoute({ type: 'content', prefix: t.prefix, slug: t.slug || null }); }
    else if (t.type === 'roadmap') { setView('learn'); window.dispatchEvent(new CustomEvent('ffm:learn-roadmap')); }
    else if (t.type === 'notfound') { setView('notfound'); }
    else if (t.type === 'view') { setView(t.view); if (t.view !== 'articles') setArticleSlug(null); }
  }, []);

  // Push a clean URL via the History API. Falls back to a hash if pushState is
  // unavailable or blocked (e.g. some sandboxed iframes).
  const writeUrl = useCallback((t) => {
    const path = pathFor(t);
    try {
      if (window.location.pathname + window.location.search !== path) {
        internalNav.current = true;
        window.history.pushState({}, '', path);
      }
    } catch (e) {
      try { window.location.hash = path; } catch (e2) { /* ignore */ }
    }
  }, []);

  const navigate = useCallback((t) => { apply(t); writeUrl(t); }, [apply, writeUrl]);

  const goToLearn = useCallback((anchor) => {
    if (anchor === 'roadmap') navigate({ type: 'roadmap' });
    else navigate({ type: 'learn', anchor });
  }, [navigate]);
  const goToPractice = useCallback((mode, refId) => {
    if (mode === 'reactq') return navigate({ type: 'reactq', slug: refId });
    if (mode === 'concept') return navigate({ type: 'content', prefix: 'concepts', slug: refId });
    return navigate({ type: 'practice', mode, refId });
  }, [navigate]);
  const openArticle = useCallback((slug) => navigate({ type: 'article', slug }), [navigate]);
  const onChangeView = useCallback((v) => {
    if (v === 'articles') navigate({ type: 'article', slug: null });
    else if (v === 'library') navigate({ type: 'library' });
    else navigate({ type: 'view', view: v });
  }, [navigate]);

  // route from the URL on first load + on back/forward (popstate) and legacy hashchange
  useEffect(() => {
    apply(parseLocation(window.location));
    const onPop = () => apply(parseLocation(window.location));
    const onHash = () => { if (!internalNav.current) apply(parseLocation(window.location)); internalNav.current = false; };
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onHash);
    const onLesson = (e) => navigate({ type: 'lesson', slug: (e.detail && e.detail.slug) || null });
    window.addEventListener('ffm:open-lesson', onLesson);
    const onReactq = (e) => navigate({ type: 'reactq', slug: (e.detail && e.detail.slug) || null });
    window.addEventListener('ffm:open-reactq', onReactq);
    return () => { window.removeEventListener('popstate', onPop); window.removeEventListener('hashchange', onHash); window.removeEventListener('ffm:open-lesson', onLesson); window.removeEventListener('ffm:open-reactq', onReactq); };
  }, [apply, navigate]);

  // reset SEO head to site defaults whenever a non-SEO-managed tab is shown
  useEffect(() => {
    if (TAB_VIEWS.includes(view) && view !== 'articles' && view !== 'library') resetHead();
  }, [view]);

  // announce navigation to screen readers (SPA route changes are otherwise silent)
  useEffect(() => {
    const LABELS = { learn: 'Learn', dashboard: 'Dashboard', practice: 'Practice', browse: 'Browse questions', plan: 'Plan', companies: 'Company focus', resources: 'Resources', articles: 'Articles', lessons: 'Tutorials', library: 'Library', settings: 'Settings', about: 'About', contact: 'Contact', privacy: 'Privacy' };
    const id = requestAnimationFrame(() => {
      if (view === 'articles' && articleSlug) return; // the article view announces its own title
      if (view === 'lessons' && lessonSlug) return; // the lesson view announces its own title
      if (view === 'library' && libRoute && libRoute.slug) return; // item view announces its own title
      announce((LABELS[view] || view) + ' page');
    });
    return () => cancelAnimationFrame(id);
  }, [view, articleSlug, lessonSlug, libRoute]);

  // First-run onboarding: only on a clean landing (no deep link), once ever.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    applySettings();
    const onReplay = () => setShowOnboarding(true);
    window.addEventListener('ffm:replay-onboarding', onReplay);
    const onNav = (e) => { if (e.detail) navigate(e.detail); };
    window.addEventListener('ffm:navigate', onNav);
    const path = window.location.pathname.replace(/\/+$/, '');
    const clean = path === '' || path === '/' || path === '/learn';
    let t;
    if (clean && !hasOnboarded()) {
      t = setTimeout(() => setShowOnboarding(true), 400);
    }
    return () => { window.removeEventListener('ffm:replay-onboarding', onReplay); window.removeEventListener('ffm:navigate', onNav); if (t) clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // (Learn anchor scrolling is handled inside the Learn component, which can
  // switch to the regular track, reveal content, and scroll with the right
  // sticky-header offset — see the `anchor` prop below.)

  const isStatic = STATIC_VIEWS.includes(view);

  // Mount a lazy view only once it has been opened, then keep it mounted (via
  // display:none) so its state (e.g. the code editor) persists across tab
  // switches. This keeps the initial bundle to the shell + Learn.
  const seenRef = useRef({ home: true, learn: true });
  seenRef.current[view] = true;
  const seen = seenRef.current;

  return (
    <ToastProvider>
      <ConfirmProvider>
        <ProgressProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-amber focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-bg">
            Skip to content
          </a>
          <div className="flex min-h-full flex-col">
            <AppBar view={view} onChange={onChangeView} />
            <main id="main" className="flex-1 max-lg:pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
              <Suspense fallback={<ViewSkeleton />}>
              <div style={{ display: view === 'home' ? 'block' : 'none' }}>
                <Home onChangeView={onChangeView} goToPractice={goToPractice} onNavigate={navigate} />
              </div>
              <div style={{ display: view === 'learn' ? 'block' : 'none' }}>
                <Learn onGoToPractice={goToPractice} anchor={pending} />
              </div>
              {seen.practice && (
                <div style={{ display: view === 'practice' ? 'block' : 'none' }} className="fade-in">
                  <Practice active={view === 'practice'} onGoToLearn={goToLearn} intent={practiceIntent} />
                </div>
              )}
              {seen.plan && (
                <div style={{ display: view === 'plan' ? 'block' : 'none' }} className="fade-in">
                  <Plan onGoToLearn={goToLearn} onGoToPractice={goToPractice} />
                </div>
              )}
              {seen.dashboard && (
                <div style={{ display: view === 'dashboard' ? 'block' : 'none' }} className="fade-in">
                  <Dashboard goToPractice={goToPractice} onNavigate={navigate} />
                </div>
              )}
              {seen.browse && (
                <div style={{ display: view === 'browse' ? 'block' : 'none' }} className="fade-in">
                  <Browse goToPractice={goToPractice} />
                </div>
              )}
              {view === 'companies' && (
                <div className="fade-in">
                  <Companies goToPractice={goToPractice} />
                </div>
              )}
              {view === 'articles' && (
                <div className="fade-in">
                  <Articles
                    slug={articleSlug}
                    onOpen={openArticle}
                    onBack={() => navigate({ type: 'article', slug: null })}
                    onGoToLearn={goToLearn}
                    onGoToPractice={goToPractice}
                  />
                </div>
              )}
              {view === 'lessons' && (
                <div className="fade-in">
                  <JsTutorial
                    slug={lessonSlug}
                    reactSlug={reactSlug}
                    reactLessonSlug={reactLessonSlug}
                    tab={tutorialTab}
                    reactSection={reactSection}
                    onOpenLesson={(sl) => navigate({ type: 'lesson', slug: sl })}
                    onOpenReactQuestion={(sl) => navigate({ type: 'reactq', slug: sl })}
                    onOpenReactLesson={(sl) => navigate({ type: 'reactlesson', slug: sl })}
                    onChangeTab={(tb) => navigate(tb === 'react' ? { type: 'reactlesson', slug: null } : { type: 'lesson', slug: null })}
                    onChangeReactSection={(sec) => navigate(sec === 'questions' ? { type: 'reactq', slug: null } : { type: 'reactlesson', slug: null })}
                    onPractice={goToPractice}
                  />
                </div>
              )}
              {view === 'library' && (
                <div className="fade-in">
                  <ContentLibrary route={libRoute} onNavigate={navigate} />
                </div>
              )}
              {seen.resources && (
                <div style={{ display: view === 'resources' ? 'block' : 'none' }} className="fade-in">
                  <Resources />
                </div>
              )}
              {view === 'settings' && <div className="fade-in"><Settings onNavigate={navigate} /></div>}
              {isStatic && view !== 'settings' && <div className="fade-in"><StaticPage page={view} /></div>}
              {view === 'notfound' && <div className="fade-in"><StaticPage page="notfound" /></div>}
              </Suspense>
            </main>
            <Footer onNavigate={onChangeView} />
          </div>
          <BottomNav view={view} onChange={onChangeView} onMore={() => setMoreOpen(true)} />
          <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} onChange={onChangeView} />
          {showOnboarding && (
            <Onboarding
              onDone={() => { setShowOnboarding(false); navigate({ type: 'view', view: 'dashboard' }); }}
              onSkip={() => setShowOnboarding(false)}
            />
          )}
          <ShortcutOverlay />
          <Spotlight onNavigate={(t) => {
            if (t.type === 'learn') goToLearn(t.anchor);
            else if (t.type === 'practice') goToPractice(t.mode, t.refId);
            else if (t.type === 'roadmap') navigate({ type: 'roadmap' });
            else if (t.type === 'lesson') navigate({ type: 'lesson', slug: t.slug || null });
            else if (t.type === 'view') onChangeView(t.view);
          }} />
        </ProgressProvider>
      </ConfirmProvider>
    </ToastProvider>
  );
}
