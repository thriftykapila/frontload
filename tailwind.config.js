/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(${v}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('--c-bg'), bg2: c('--c-bg2'), bg3: c('--c-bg3'), bg4: c('--c-bg4'),
        ink: c('--c-ink'), inksoft: c('--c-inksoft'), inkfaint: c('--c-inkfaint'),
        amber: c('--c-amber'), amber2: c('--c-amber2'), teal: c('--c-teal'), tealdeep: c('--c-tealdeep'),
        rose: c('--c-rose'), violet: c('--c-violet'), green: c('--c-green'),
        line: c('--c-line'), codebg: c('--c-codebg'),
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      // Three deliberate content widths. `reading` keeps prose at a comfortable
      // ~70-character measure; `wide` is for card/list/dashboard layouts; `full`
      // is for IDE-style workspaces that should use nearly all the viewport.
      maxWidth: {
        reading: '46rem',  // ~736px — guide body, articles, static pages
        wide: '84rem',     // ~1344px — dashboard, browse, companies, plan
        full: '96rem',     // ~1536px — practice editor workspaces
      },
    },
  },
  plugins: [],
};
