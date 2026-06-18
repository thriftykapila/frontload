// Tooling glossary — bundlers, compilers, package managers, linters, and the
// build-time machinery a senior frontend engineer is expected to understand.
// Each entry is its own indexable page: a short one-line definition (used in
// the index list and as the SEO meta description), a body of authored blocks,
// optional deep-links into the practice drills, and a few related-term
// cross-links. All prose is original and cross-checked against the documented
// behaviour of the respective tools; no text is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js / aiQuestions.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted config/CLI snippet (not runnable)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryTooling = [
  {
    term: 'Webpack',
    slug: 'webpack',
    aliases: ['webpack bundler'],
    categories: ['Tooling', 'Performance'],
    short: 'A module bundler that builds a dependency graph and emits optimized assets.',
    blocks: [
      { t: 'p', v: '<strong>Webpack</strong> is a module bundler: starting from one or more entry points, it follows every <code>import</code> and <code>require</code> to build a graph of your application’s modules, then stitches them into a small number of output files the browser can load. It treats every asset — JavaScript, CSS, images, fonts — as a module that can be transformed on the way in.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Webpack reads its config, resolves the entry, and recursively parses each module to discover its dependencies. <em>Loaders</em> transform individual files (TypeScript to JavaScript, SCSS to CSS) as they are added to the graph, while <em>plugins</em> hook into the wider build lifecycle to do things loaders cannot — generating an HTML file, extracting CSS, or analysing the bundle. Finally it groups modules into <em>chunks</em> and writes them to the output directory.' },
      { t: 'h', v: 'A minimal config' },
      { t: 'code', caption: 'webpack.config.js — entry, output, and a loader rule.', v: `const path = require('path');

module.exports = {
  mode: 'production',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    clean: true,
  },
  module: {
    rules: [
      { test: /[.]css$/i, use: ['style-loader', 'css-loader'] },
    ],
  },
};` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Large, established applications with complex asset pipelines and many custom transforms.',
        'Projects needing fine-grained control over chunking, caching, and output naming.',
        'Setups that rely on the mature plugin ecosystem (Module Federation, bundle analysis, legacy support).',
        'Migrating or maintaining codebases already standardised on webpack tooling.',
      ] },
      { t: 'warn', v: 'Webpack’s power is also its cost: configuration sprawls quickly, and its from-scratch JavaScript-based build is noticeably slower than newer esbuild- or Rust-based tools. For greenfield projects a tool like Vite is usually a better default; reach for webpack when you need its specific control or ecosystem.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['webpack-loaders', 'webpack-plugins', 'vite', 'bundling', 'code-splitting'],
  },
  {
    term: 'Webpack loaders',
    slug: 'webpack-loaders',
    aliases: ['loaders', 'webpack loader'],
    categories: ['Tooling'],
    short: 'Transforms that convert non-JS files into modules webpack can bundle.',
    blocks: [
      { t: 'p', v: 'A <strong>loader</strong> is a function webpack applies to a file’s source as it enters the dependency graph. Webpack itself only understands JavaScript and JSON; loaders teach it to handle everything else by transforming each matched file into something it can include — turning TypeScript into JavaScript, SCSS into CSS, or an SVG into a module export.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You declare loaders in <code>module.rules</code>, each rule matching files with a <code>test</code> regular expression and listing the loaders to run. Loaders are <em>chained</em> and execute right-to-left (or bottom-to-top): the last loader receives the raw file, and each loader’s output feeds the previous one. So <code>use: [\'style-loader\', \'css-loader\', \'sass-loader\']</code> compiles Sass, resolves CSS imports, then injects the result into the DOM.' },
      { t: 'h', v: 'A loader chain' },
      { t: 'code', caption: 'Rules for styles and TypeScript — note the right-to-left order.', v: `module.exports = {
  module: {
    rules: [
      {
        test: /[.]scss$/i,
        use: ['style-loader', 'css-loader', 'sass-loader'],
      },
      {
        test: /[.]tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /[.](png|jpg|svg)$/i,
        type: 'asset/resource',
      },
    ],
  },
};` },
      { t: 'h', v: 'Common loaders' },
      { t: 'ul', v: [
        '<code>babel-loader</code> / <code>ts-loader</code> / <code>swc-loader</code> — compile modern or typed JavaScript down to a supported target.',
        '<code>css-loader</code> resolves <code>@import</code>/<code>url()</code>, <code>style-loader</code> injects styles, <code>sass-loader</code>/<code>postcss-loader</code> preprocess.',
        'Asset modules (<code>type: \'asset/resource\'</code>) have largely replaced the old <code>file-loader</code>/<code>url-loader</code>.',
      ] },
      { t: 'warn', v: 'Loader order is a frequent source of confusion — the array runs right-to-left, not left-to-right, so a misordered chain (CSS before Sass) fails in baffling ways. Also keep heavy loaders off <code>node_modules</code> with <code>exclude</code>, or build times balloon.' },
    ],
    practice: [],
    see: ['webpack', 'webpack-plugins', 'babel', 'transpilation'],
  },
  {
    term: 'Webpack plugins',
    slug: 'webpack-plugins',
    aliases: ['plugins', 'webpack plugin'],
    categories: ['Tooling'],
    short: 'Hooks into the build lifecycle that do work loaders cannot.',
    blocks: [
      { t: 'p', v: 'A <strong>plugin</strong> taps into webpack’s build lifecycle to perform work that spans the whole bundle rather than a single file. Where a loader transforms one file at a time, a plugin can react to events across the entire compilation — generating an HTML file, extracting CSS into its own asset, injecting environment variables, or analysing the final output.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Webpack runs on a hook system (built on the <code>tapable</code> library): the compiler and compilation expose dozens of lifecycle hooks, and a plugin is simply an object with an <code>apply(compiler)</code> method that subscribes to the hooks it cares about. When that point in the build is reached, webpack invokes the plugin’s callback, giving it access to the compilation to read and mutate assets.' },
      { t: 'h', v: 'Registering plugins' },
      { t: 'code', caption: 'webpack.config.js — plugins are instances added to the plugins array.', v: `const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const webpack = require('webpack');

module.exports = {
  plugins: [
    new HtmlWebpackPlugin({ template: './src/index.html' }),
    new MiniCssExtractPlugin({ filename: '[name].[contenthash].css' }),
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': JSON.stringify('production'),
    }),
  ],
};` },
      { t: 'h', v: 'Common plugins' },
      { t: 'ul', v: [
        '<code>HtmlWebpackPlugin</code> generates an HTML entry and auto-injects the hashed script and style tags.',
        '<code>MiniCssExtractPlugin</code> pulls CSS out of the JS bundle into cacheable <code>.css</code> files.',
        '<code>DefinePlugin</code> replaces identifiers (like <code>process.env.NODE_ENV</code>) at compile time, enabling dead-code elimination.',
        '<code>BundleAnalyzerPlugin</code> visualises what is taking up space in the output.',
      ] },
      { t: 'warn', v: 'Plugins run with full access to the compilation, so a poorly written one can slow every build or corrupt output. Distinguish them from loaders in interviews: loaders transform individual files; plugins act on the whole build via lifecycle hooks.' },
    ],
    practice: [],
    see: ['webpack', 'webpack-loaders', 'minification', 'tree-shaking'],
  },
  {
    term: 'Babel',
    slug: 'babel',
    aliases: ['babeljs', 'babel compiler'],
    categories: ['Tooling', 'JavaScript'],
    short: 'A JavaScript compiler that converts modern syntax to backward-compatible code.',
    blocks: [
      { t: 'p', v: '<strong>Babel</strong> is a JavaScript compiler that takes modern JavaScript (and JSX, TypeScript syntax, proposed features) and rewrites it into an equivalent form older environments understand. It lets you write the language you want today while shipping code that runs in the browsers and runtimes you actually support.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Babel works in three stages: it <em>parses</em> source into an abstract syntax tree (AST), <em>transforms</em> that tree by running a pipeline of plugins that rewrite nodes, then <em>generates</em> JavaScript back from the modified tree. Most of the real work lives in plugins; a <em>preset</em> is just a curated bundle of plugins — <code>@babel/preset-env</code> chooses the right syntax transforms for your target browsers automatically.' },
      { t: 'h', v: 'Configuration' },
      { t: 'code', caption: 'babel.config.js — presets handle the common cases for you.', v: `module.exports = {
  presets: [
    ['@babel/preset-env', { targets: '> 0.5%, not dead' }],
    '@babel/preset-react',
    '@babel/preset-typescript',
  ],
  plugins: [],
};` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Transpiling modern syntax (optional chaining, class fields) down to a supported baseline.',
        'Compiling JSX into <code>React.createElement</code> / the automatic runtime calls.',
        'Stripping TypeScript types for a fast build (type-checking is left to <code>tsc</code>).',
        'Writing custom codemods and AST transforms for large-scale refactors.',
      ] },
      { t: 'warn', v: 'Babel transforms <em>syntax</em> but does not add missing <em>APIs</em> — it will downlevel an arrow function, but <code>Promise</code> or <code>Array.prototype.flat</code> still need a polyfill (via <code>core-js</code>). And Babel’s <code>preset-typescript</code> only strips types; it never type-checks, so you still need <code>tsc --noEmit</code> in CI.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['transpilation', 'polyfill', 'esbuild', 'tsconfig', 'webpack-loaders'],
  },
  {
    term: 'Vite',
    slug: 'vite',
    aliases: ['vitejs'],
    categories: ['Tooling', 'Performance'],
    short: 'A dev server and build tool using native ESM in dev and Rollup for production.',
    blocks: [
      { t: 'p', v: '<strong>Vite</strong> is a frontend build tool built around two ideas: an extremely fast dev server that serves your source over native ES modules without bundling, and an optimized production build that bundles with Rollup. The name (French for "quick") reflects the goal — near-instant startup and updates regardless of project size.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'In development, Vite does not bundle your app. The browser requests modules over native ESM, and Vite transforms each file on demand as it is requested — so startup time is roughly constant no matter how large the codebase. It pre-bundles dependencies once with esbuild (turning many small <code>node_modules</code> files into a few) to avoid request waterfalls. For production it switches to a full Rollup build to get tree-shaking, code-splitting, and minification.' },
      { t: 'h', v: 'Configuration' },
      { t: 'code', caption: 'vite.config.js — minimal, with the React plugin.', v: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    sourcemap: true,
  },
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Greenfield single-page apps where fast cold start and instant HMR matter.',
        'Projects on React, Vue, Svelte, or Solid — first-class plugins exist for each.',
        'Replacing slow Create React App or legacy webpack setups.',
        'Library builds via its library mode, which wraps Rollup with sensible defaults.',
      ] },
      { t: 'warn', v: 'Vite uses two different engines — esbuild for dev/dependency pre-bundling and Rollup for production — so a bug can appear in one mode and not the other. Always test the production build, not just the dev server, before shipping.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['rollup', 'esbuild', 'webpack', 'hot-module-replacement', 'bundling'],
  },
  {
    term: 'esbuild',
    slug: 'esbuild',
    aliases: ['es-build'],
    categories: ['Tooling', 'Performance'],
    short: 'An extremely fast JavaScript bundler and minifier written in Go.',
    blocks: [
      { t: 'p', v: '<strong>esbuild</strong> is a bundler, transpiler, and minifier written in Go and designed for raw speed — it is commonly one to two orders of magnitude faster than JavaScript-based tools. It bundles, transforms TypeScript and JSX, minifies, and tree-shakes, all in a single fast pass.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Its speed comes from deliberate choices: it is written in a compiled language (Go) rather than JavaScript, it parallelises work across all CPU cores, and it does as much as possible in a single pass over the AST while sharing that AST between parsing, transforming, and printing. The trade-off is a smaller, more opinionated feature set than webpack or Rollup.' },
      { t: 'h', v: 'CLI and API' },
      { t: 'code', caption: 'Bundling from the CLI, then the equivalent build API call.', v: `# Command line
esbuild src/index.tsx --bundle --minify --outfile=dist/app.js

# Or via the JS API (build.js)
require('esbuild').build({
  entryPoints: ['src/index.tsx'],
  bundle: true,
  minify: true,
  sourcemap: true,
  target: ['es2018'],
  outfile: 'dist/app.js',
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Powering faster pipelines — Vite uses it for dependency pre-bundling, many tools for transpilation.',
        'Transpiling TypeScript/JSX where you want speed and do not need type-checking.',
        'Quick library or script bundling without a heavyweight config.',
        'CI steps where build speed directly affects feedback time.',
      ] },
      { t: 'warn', v: 'esbuild strips TypeScript types without checking them, and its plugin API is narrower than webpack’s — some advanced transforms simply are not available. For complex applications it is often used as a fast layer underneath a higher-level tool rather than on its own.' },
    ],
    practice: [],
    see: ['vite', 'rollup', 'webpack', 'minification', 'transpilation'],
  },
  {
    term: 'Rollup',
    slug: 'rollup',
    aliases: ['rollupjs'],
    categories: ['Tooling', 'Performance'],
    short: 'A module bundler focused on ES modules and clean library output.',
    blocks: [
      { t: 'p', v: '<strong>Rollup</strong> is a module bundler built around ES modules. It pioneered effective tree-shaking and produces lean, flat output, which makes it the default choice for bundling JavaScript <em>libraries</em> — and it is the engine behind Vite’s production builds.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Because Rollup treats ESM as the native module format, it can statically analyse <code>import</code>/<code>export</code> bindings to determine exactly which exports are actually used and drop the rest — true tree-shaking. It then hoists modules into a single scope where possible, producing smaller, flatter bundles than the per-module wrapper functions older bundlers emit. It can output multiple formats (ESM, CommonJS, UMD) from one build.' },
      { t: 'h', v: 'Configuration' },
      { t: 'code', caption: 'rollup.config.js — one input, multiple output formats.', v: `import resolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/index.js',
  output: [
    { file: 'dist/bundle.cjs', format: 'cjs' },
    { file: 'dist/bundle.mjs', format: 'es' },
  ],
  plugins: [resolve(), terser()],
};` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Publishing libraries that ship clean ESM and CommonJS builds for consumers.',
        'Bundling where small, tree-shaken output matters more than a rich asset pipeline.',
        'As the production bundler inside Vite, configured for you.',
        'Producing multiple module formats from a single source in one pass.',
      ] },
      { t: 'warn', v: 'Rollup shines for libraries but is less ergonomic for full applications — handling assets, dev servers, and HMR needs extra plugins and config that webpack or Vite provide out of the box. Pick the tool to match the artifact: a library versus an app.' },
    ],
    practice: [],
    see: ['vite', 'esbuild', 'webpack', 'tree-shaking', 'bundling'],
  },
  {
    term: 'Source maps',
    slug: 'source-maps',
    aliases: ['sourcemap', 'source map'],
    categories: ['Tooling', 'Performance'],
    short: 'Files that map compiled, minified code back to your original source.',
    blocks: [
      { t: 'p', v: 'A <strong>source map</strong> is a file that records how positions in transformed output (minified, bundled, transpiled) correspond to positions in your original source. With it, DevTools and error trackers can show you the code you actually wrote — original file names, line numbers, and variable names — instead of an unreadable single-line bundle.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A build tool emits a <code>.map</code> file (JSON) alongside the output. It contains the original sources and a <code>mappings</code> field of VLQ-encoded segments that translate each generated line and column back to a source line and column. The generated file ends with a <code>sourceMappingURL</code> comment pointing at the map, which the browser loads only when DevTools is open — so it costs your users nothing at runtime.' },
      { t: 'h', v: 'Shape of a source map' },
      { t: 'code', caption: 'A source map is JSON; the mappings string is VLQ-encoded.', v: `{
  "version": 3,
  "file": "app.min.js",
  "sources": ["../src/index.js", "../src/util.js"],
  "names": ["render", "total"],
  "mappings": "AAAA,SAASA,UAAU,GAAG..."
}

// At the end of app.min.js:
//# sourceMappingURL=app.min.js.map` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Debugging production issues against readable source in DevTools.',
        'Symbolicating stack traces in error-monitoring tools (Sentry, Datadog) so reports point at real code.',
        'Stepping through TypeScript or JSX in the debugger even though the browser runs compiled JS.',
      ] },
      { t: 'warn', v: 'Publicly serving source maps exposes your original source to anyone who opens DevTools. For proprietary code, upload maps privately to your error tracker and avoid deploying them as public assets — or use a build mode that omits the <code>sourceMappingURL</code> comment from shipped files.' },
    ],
    practice: [],
    see: ['webpack', 'minification', 'transpilation', 'vite'],
  },
  {
    term: 'Hot Module Replacement',
    slug: 'hot-module-replacement',
    aliases: ['hmr', 'hot reload', 'fast refresh'],
    categories: ['Tooling', 'Performance'],
    short: 'Swapping changed modules into a running app without a full reload.',
    blocks: [
      { t: 'p', v: '<strong>Hot Module Replacement</strong> (HMR) updates the modules you edit in a running application without reloading the whole page. Because the app is not restarted, you keep your current state — the open modal, the form you half-filled, the route you navigated to — and see the change almost instantly.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The dev server watches your files and keeps a connection (usually a WebSocket) to the browser. When you save, it builds just the changed module and pushes an update message. A small HMR runtime in the page swaps the new module in, re-runs only what depends on it, and disposes the old version. Frameworks add <em>state-preserving</em> integrations — React Fast Refresh, for instance, re-renders edited components while keeping their hook state where it safely can.' },
      { t: 'h', v: 'Accepting updates' },
      { t: 'code', caption: 'The HMR API lets a module accept its own updates.', v: `export function setupCounter(el) {
  // ... wire up the counter ...
}

// Frameworks usually handle this for you; the raw API looks like:
if (import.meta.hot) {
  import.meta.hot.accept((newModule) => {
    // re-run with the updated module instead of reloading the page
    newModule.setupCounter(document.querySelector('#counter'));
  });
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Tweaking CSS or component markup and seeing it update without losing app state.',
        'Iterating on a deep UI flow (step 4 of a wizard) without re-walking the earlier steps.',
        'Tightening the edit-feedback loop so changes feel instant during development.',
      ] },
      { t: 'warn', v: 'HMR is a development convenience, not a production feature. State preservation is best-effort — editing module-level side effects or non-component code often forces a full reload, and a hot-updated app can drift from a freshly loaded one. If something behaves oddly, do a hard refresh before assuming it is a real bug.' },
    ],
    practice: [],
    see: ['vite', 'webpack', 'hydration', 'rendering-strategies'],
  },
  {
    term: 'Polyfill',
    slug: 'polyfill',
    aliases: ['polyfills', 'shim'],
    categories: ['Tooling', 'JavaScript', 'Web Platform'],
    short: 'Code that implements a missing API so older environments behave like new ones.',
    blocks: [
      { t: 'p', v: 'A <strong>polyfill</strong> is code that supplies a feature an environment lacks, so that older browsers behave as if they natively supported a newer API. Where a transpiler rewrites <em>syntax</em>, a polyfill provides a missing <em>runtime API</em> — implementing <code>Promise</code>, <code>fetch</code>, or <code>Array.prototype.flat</code> when the host does not.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A polyfill typically checks whether a feature already exists and, only if it is absent, defines it — often on the relevant prototype or global object. This <em>feature detection</em> means modern browsers that already have the API pay nothing, while older ones get a working (if sometimes slower) implementation. Libraries like <code>core-js</code> bundle hundreds of these, and <code>@babel/preset-env</code> can inject only the ones your target browsers need.' },
      { t: 'h', v: 'A hand-written polyfill' },
      { t: 'code', caption: 'Feature-detect first, then define only if missing.', v: `if (!Array.prototype.at) {
  Object.defineProperty(Array.prototype, 'at', {
    value: function (n) {
      n = Math.trunc(n) || 0;
      if (n < 0) n += this.length;
      if (n < 0 || n >= this.length) return undefined;
      return this[n];
    },
    writable: true,
    configurable: true,
  });
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Supporting older browsers that lack <code>Promise</code>, <code>fetch</code>, <code>IntersectionObserver</code>, and similar APIs.',
        'Letting application code call a modern API uniformly while the polyfill fills gaps underneath.',
        'Pairing with a transpiler so both syntax and APIs are covered for your support matrix.',
      ] },
      { t: 'warn', v: 'Do not ship polyfills your audience does not need — they add bytes and parse time for every user, including modern browsers. Target precisely with <code>preset-env</code> and a browserslist, prefer feature detection over user-agent sniffing, and remember a polyfill may not perfectly match native semantics or performance.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['transpilation', 'babel', 'package-managers', 'prototype-chain'],
  },
  {
    term: 'Transpilation',
    slug: 'transpilation',
    aliases: ['transpile', 'transpiling', 'source-to-source compilation'],
    categories: ['Tooling', 'JavaScript'],
    short: 'Translating source code from one language or version to an equivalent one.',
    blocks: [
      { t: 'p', v: '<strong>Transpilation</strong> (source-to-source compilation) translates code from one language or language version into another at the same level of abstraction — modern JavaScript to older JavaScript, TypeScript to JavaScript, JSX to plain function calls. The output is human-readable code in a sibling language, not machine code.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A transpiler parses source into an abstract syntax tree, rewrites the parts that the target does not support, and prints new source from the modified tree. Crucially it transforms <em>syntax</em>, not runtime capabilities: an arrow function becomes a regular function, optional chaining becomes a guarded property access, but a missing API like <code>Promise</code> is left untouched — that is a polyfill’s job.' },
      { t: 'h', v: 'Before and after' },
      { t: 'code', caption: 'Modern input (top) and a downlevelled equivalent (bottom).', v: `// Source you write
const total = items?.reduce((sum, i) => sum + i.price, 0) ?? 0;

// Roughly what a transpiler emits for an older target
var total =
  items === null || items === undefined
    ? undefined
    : items.reduce(function (sum, i) {
        return sum + i.price;
      }, 0);
total = total !== null && total !== undefined ? total : 0;` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Writing modern JavaScript while shipping code older browsers and runtimes can run.',
        'Compiling TypeScript, JSX, or Vue/Svelte templates into standard JavaScript.',
        'Adopting proposed language features ahead of broad native support.',
      ] },
      { t: 'warn', v: 'Transpiling to a very old target inflates bundle size and can hide performance: a slick async generator may become hundreds of lines of helper code. Set your target no lower than your real browser support requires, and remember transpilation alone does not provide missing APIs — pair it with polyfills.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['babel', 'polyfill', 'esbuild', 'tsconfig', 'bundling'],
  },
  {
    term: 'Bundling',
    slug: 'bundling',
    aliases: ['bundle', 'module bundling'],
    categories: ['Tooling', 'Performance', 'Network'],
    short: 'Combining many source modules into fewer files for efficient delivery.',
    blocks: [
      { t: 'p', v: '<strong>Bundling</strong> is the process of combining your many source modules — and their dependencies — into a smaller number of files for the browser to download. A bundler follows the import graph from an entry point and concatenates the reachable modules, resolving the relationships between them so the result runs as one program.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Starting at an entry, the bundler resolves each <code>import</code> to a file, parses it for further imports, and builds a complete dependency graph. It then assigns each module an identifier, wraps or hoists them so their scopes do not collide, and emits one or more output files (<em>chunks</em>) with a small runtime that wires the modules together. Along the way it can apply tree-shaking, minification, and code-splitting.' },
      { t: 'h', v: 'Why combine modules at all' },
      { t: 'ul', v: [
        'Historically, fewer HTTP requests meant faster loads under HTTP/1.1’s per-request overhead.',
        'Dead-code elimination across modules is only possible once the whole graph is known.',
        'Resolving bare specifiers (<code>import x from \'lodash\'</code>) into real file paths the browser can fetch.',
        'Applying transforms (TypeScript, JSX, CSS modules) uniformly across the graph.',
      ] },
      { t: 'note', v: 'With HTTP/2 multiplexing and native ES modules, the "always bundle everything into one file" rule has relaxed. Modern tools split into several cacheable chunks rather than one giant file, and dev servers like Vite skip bundling during development entirely.' },
      { t: 'warn', v: 'A single huge bundle hurts both first load and caching: users download code for routes they never visit, and one small change busts the cache for the whole file. Use code-splitting to break the graph along route and component boundaries so the browser fetches only what each view needs.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['code-splitting', 'tree-shaking', 'minification', 'webpack', 'rollup'],
  },
  {
    term: 'Minification',
    slug: 'minification',
    aliases: ['minify', 'minifier', 'uglify'],
    categories: ['Tooling', 'Performance', 'Network'],
    short: 'Shrinking code by removing whitespace and renaming symbols, preserving behavior.',
    blocks: [
      { t: 'p', v: '<strong>Minification</strong> reduces the size of code without changing what it does. A minifier strips whitespace, comments, and newlines, shortens local variable names, and collapses syntax — turning readable source into a compact form that downloads and parses faster.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A JavaScript minifier (Terser, esbuild, SWC) parses the code into an AST so it can transform it safely rather than mangling text. It renames local identifiers to single letters, removes dead code, folds constant expressions, and drops anything provably unused — then prints the AST with no superfluous characters. Because it understands scope, it can shorten <code>userAccountBalance</code> to <code>a</code> without breaking references.' },
      { t: 'h', v: 'Enabling it' },
      { t: 'code', caption: 'Minification is usually a build flag, not hand-written.', v: `# esbuild
esbuild src/index.js --bundle --minify --outfile=dist/app.js

# webpack: minification runs automatically in production mode
module.exports = {
  mode: 'production', // enables TerserPlugin and other optimizations
};` },
      { t: 'h', v: 'What it does' },
      { t: 'ul', v: [
        'Removes whitespace, comments, and unnecessary punctuation.',
        'Renames local variables and function parameters to the shortest safe names.',
        'Eliminates dead code and folds constants (<code>const x = 2 * 3</code> becomes <code>6</code>).',
        'Often paired with compression (gzip/Brotli) on the wire for further savings.',
      ] },
      { t: 'warn', v: 'Minifiers may not safely shorten names exposed across module boundaries or accessed dynamically (by string), and aggressive options can break code that relies on function names or property names that look unused. Ship source maps so production stack traces remain debuggable after symbols are mangled.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['bundling', 'tree-shaking', 'source-maps', 'esbuild', 'webpack-plugins'],
  },
  {
    term: 'Module Federation',
    slug: 'module-federation',
    aliases: ['micro-frontends', 'federated modules'],
    categories: ['Tooling', 'System Design', 'Performance'],
    short: 'Loading code from separately-built, separately-deployed apps at runtime.',
    blocks: [
      { t: 'p', v: '<strong>Module Federation</strong> lets one application load code from another that was built and deployed independently, <em>at runtime</em>. Each app can expose modules and consume modules exposed by others, which makes it a foundational technique for micro-frontends — multiple teams shipping parts of one UI on their own schedules.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A <em>host</em> application declares <em>remotes</em> it can load and which dependencies it is willing to share. At runtime the host fetches a small manifest from each remote and dynamically imports the exposed module over the network. Shared dependencies (React, a design system) are negotiated so a single compatible copy is loaded once rather than duplicated per remote, with version rules deciding what counts as compatible.' },
      { t: 'h', v: 'Host and remote config' },
      { t: 'code', caption: 'A remote exposes modules; a host consumes them.', v: `// Remote (webpack.config.js)
new ModuleFederationPlugin({
  name: 'checkout',
  filename: 'remoteEntry.js',
  exposes: { './Cart': './src/Cart' },
  shared: ['react', 'react-dom'],
});

// Host (webpack.config.js)
new ModuleFederationPlugin({
  name: 'shell',
  remotes: { checkout: 'checkout@https://checkout.example.com/remoteEntry.js' },
  shared: ['react', 'react-dom'],
});` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Micro-frontend architectures where independent teams own and deploy slices of one app.',
        'Sharing a common library or design system across several deployed applications without republishing.',
        'Rolling out a feature from a remote without rebuilding and redeploying the host.',
      ] },
      { t: 'warn', v: 'Runtime composition adds real operational complexity: version mismatches in shared dependencies can break consumers at runtime (not build time), a slow or down remote degrades the host, and debugging spans multiple deployments. Adopt it for genuine organisational scaling needs, not as a default architecture.' },
    ],
    practice: [],
    see: ['webpack', 'code-splitting', 'bundling', 'semver', 'monorepo'],
  },
  {
    term: 'ESLint',
    slug: 'eslint',
    aliases: ['linter', 'linting'],
    categories: ['Tooling', 'JavaScript'],
    short: 'A pluggable linter that finds problems and enforces conventions in JS/TS.',
    blocks: [
      { t: 'p', v: '<strong>ESLint</strong> is a static analysis tool that inspects your JavaScript and TypeScript without running it, flagging likely bugs and style violations against a configurable set of rules. It catches a whole class of mistakes — unused variables, unreachable code, missing effect dependencies — at edit time, before they reach review or production.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'ESLint parses your code into an AST (via a configurable parser like <code>@typescript-eslint/parser</code>) and runs each enabled <em>rule</em>, which walks the tree and reports nodes that match a problem pattern. Rules are grouped into shareable <em>configs</em> and packaged in <em>plugins</em>; many rules are auto-fixable, so <code>--fix</code> can correct issues in place. Rule severity is yours to set: off, warning, or error.' },
      { t: 'h', v: 'Flat config' },
      { t: 'code', caption: 'eslint.config.js — the modern flat-config format.', v: `import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'no-unused-vars': 'warn',
      'react-hooks/rules-of-hooks': 'error',
      'eqeqeq': 'error',
    },
  },
];` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Catching bugs early — undefined variables, accidental reassignment, missing <code>await</code>.',
        'Enforcing team conventions and framework rules (React hooks, accessibility via <code>jsx-a11y</code>).',
        'Running in CI to block merges that introduce new violations.',
        'Auto-fixing mechanical issues on save or as a pre-commit step.',
      ] },
      { t: 'warn', v: 'Keep ESLint for code-quality rules and let a dedicated formatter own formatting — overlapping stylistic rules fight Prettier and create churn. ESLint’s built-in stylistic rules are deprecated for this reason; configure the two to coexist rather than compete.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['prettier', 'tsconfig', 'package-json', 'transpilation'],
  },
  {
    term: 'Prettier',
    slug: 'prettier',
    aliases: ['code formatter', 'formatting'],
    categories: ['Tooling'],
    short: 'An opinionated code formatter that reprints code to a consistent style.',
    blocks: [
      { t: 'p', v: '<strong>Prettier</strong> is an opinionated code formatter. It takes your code, throws away most of the original formatting, and reprints it according to a small, fixed set of rules — so every file in a project looks the same regardless of who wrote it. The point is to end debates about style by removing the choices entirely.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Prettier parses your source into an AST, discarding your line breaks and spacing, then prints the tree back out using its own algorithm that fits code to a target line width. Because it reprints from the AST rather than tweaking your text, the output is fully deterministic: the same code always formats identically. It deliberately exposes very few options, which is the source of its consistency.' },
      { t: 'h', v: 'Configuration' },
      { t: 'code', caption: '.prettierrc — the handful of options Prettier exposes.', v: `{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 80,
  "tabWidth": 2
}` },
      { t: 'h', v: 'Use cases' },
      { t: 'ul', v: [
        'Standardising formatting across a team so diffs show logic changes, not whitespace noise.',
        'Format-on-save in the editor and a formatting check in CI.',
        'Pairing with ESLint, where Prettier owns formatting and ESLint owns code quality.',
        'Formatting many languages from one tool — JS/TS, CSS, JSON, Markdown, HTML.',
      ] },
      { t: 'warn', v: 'Prettier handles formatting, not correctness — it will never tell you about a bug, an unused variable, or a missing dependency. It complements a linter, it does not replace one. Run both, and use <code>eslint-config-prettier</code> to switch off ESLint rules that would otherwise conflict.' },
    ],
    practice: [],
    see: ['eslint', 'package-json', 'tsconfig'],
  },
  {
    term: 'tsconfig.json',
    slug: 'tsconfig',
    aliases: ['tsconfig', 'typescript config', 'compiler options'],
    categories: ['Tooling', 'TypeScript'],
    short: 'The file that configures how the TypeScript compiler checks and emits code.',
    blocks: [
      { t: 'p', v: '<strong>tsconfig.json</strong> is the configuration file that tells the TypeScript compiler how to behave: which files to include, how strictly to type-check, what JavaScript version to emit, and how to resolve modules. Its presence in a directory marks that directory as the root of a TypeScript project.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'When you run <code>tsc</code>, it looks for <code>tsconfig.json</code>, reads the <code>compilerOptions</code> and file globs, and applies them to the whole project. Options like <code>target</code> and <code>module</code> control the emitted JavaScript; <code>strict</code> turns on the full suite of type-safety checks; <code>moduleResolution</code> and <code>paths</code> govern how imports are resolved. Configs can <code>extends</code> a base file, which is how shared presets work.' },
      { t: 'h', v: 'A typical config' },
      { t: 'code', caption: 'tsconfig.json for a modern bundler-based app.', v: `{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "react-jsx",
    "noEmit": true,
    "skipLibCheck": true,
    "esModuleInterop": true
  },
  "include": ["src"]
}` },
      { t: 'h', v: 'Key options' },
      { t: 'ul', v: [
        '<code>strict</code> — enables <code>noImplicitAny</code>, <code>strictNullChecks</code>, and the rest; the single most valuable setting.',
        '<code>target</code> / <code>module</code> — the JavaScript version and module system to emit.',
        '<code>noEmit</code> — type-check only and let a bundler (Vite, esbuild) do the actual compilation.',
        '<code>paths</code> / <code>baseUrl</code> — alias imports (<code>@/components</code>) to real directories.',
      ] },
      { t: 'warn', v: 'Loosening <code>strict</code> or sprinkling <code>any</code> to silence errors quietly throws away the safety you adopted TypeScript for. Start strict on new projects. Also note that many bundlers ignore <code>target</code> when they transpile — set the output target in your build tool too, not just in tsconfig.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['transpilation', 'esbuild', 'babel', 'eslint', 'package-json'],
  },
  {
    term: 'npm / yarn / pnpm',
    slug: 'package-managers',
    aliases: ['npm', 'yarn', 'pnpm', 'package manager'],
    categories: ['Tooling', 'Network'],
    short: 'Tools that install, version, and resolve a project’s dependencies.',
    blocks: [
      { t: 'p', v: 'A <strong>package manager</strong> installs your project’s dependencies, resolves their transitive dependencies into a coherent tree, and records exact versions so installs are reproducible. <strong>npm</strong> ships with Node; <strong>yarn</strong> and <strong>pnpm</strong> are popular alternatives that improve on speed, disk usage, or strictness.' },
      { t: 'h', v: 'How they work' },
      { t: 'p', v: 'You declare dependencies and their acceptable version ranges in <code>package.json</code>. The manager resolves those ranges against the registry, picks concrete versions, and writes a <em>lockfile</em> pinning the entire tree so every machine installs exactly the same bits. It then downloads packages into <code>node_modules</code>. The managers differ mainly in how they lay out that folder and cache packages.' },
      { t: 'h', v: 'Equivalent commands' },
      { t: 'code', caption: 'The same operations across the three managers.', v: `# Install everything from the lockfile
npm install
yarn install
pnpm install

# Add a dependency
npm install lodash
yarn add lodash
pnpm add lodash

# Run a one-off package binary
npx prettier --write .
pnpm dlx prettier --write .` },
      { t: 'h', v: 'How they differ' },
      { t: 'ul', v: [
        '<strong>npm</strong> — bundled with Node, flat <code>node_modules</code>, lockfile <code>package-lock.json</code>.',
        '<strong>yarn</strong> — fast installs and workspaces; modern Yarn offers Plug’n’Play to skip <code>node_modules</code>.',
        '<strong>pnpm</strong> — a global content-addressable store with hard links, so packages are stored once on disk; its non-flat layout prevents accidental access to undeclared dependencies.',
      ] },
      { t: 'warn', v: 'Always commit your lockfile — it is what makes builds reproducible across machines and CI. Do not mix managers in one repo (an <code>npm</code> install on a <code>pnpm</code> project produces a conflicting tree and a second lockfile), and use the install command that respects the lockfile (<code>npm ci</code>) in CI rather than one that may update it.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-json', 'semver', 'monorepo', 'dotenv'],
  },
  {
    term: 'Monorepo',
    slug: 'monorepo',
    aliases: ['monorepos', 'workspaces'],
    categories: ['Tooling', 'System Design'],
    short: 'One repository holding many related projects with shared tooling.',
    blocks: [
      { t: 'p', v: 'A <strong>monorepo</strong> is a single version-control repository that contains multiple distinct projects — applications, libraries, shared configs — that are developed and versioned together. It is the opposite of a <em>polyrepo</em> approach where each package lives in its own repository.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Package-manager <em>workspaces</em> (npm, yarn, pnpm) let several packages in one repo depend on each other by name, symlinking local packages into <code>node_modules</code> so a change in a shared library is immediately visible to its consumers. Build orchestrators (Turborepo, Nx) layer on top: they understand the dependency graph between packages, run tasks in the right order, and cache results so unchanged packages are not rebuilt or retested.' },
      { t: 'h', v: 'Declaring workspaces' },
      { t: 'code', caption: 'pnpm-workspace.yaml plus the root package.json.', v: `# pnpm-workspace.yaml
packages:
  - 'apps/*'
  - 'packages/*'

# Or with npm/yarn, in the root package.json:
{
  "private": true,
  "workspaces": ["apps/*", "packages/*"]
}` },
      { t: 'h', v: 'Why teams use them' },
      { t: 'ul', v: [
        'Atomic changes across multiple packages in a single commit and pull request.',
        'Shared tooling and config (ESLint, TypeScript, CI) defined once at the root.',
        'Easy local cross-package development without publishing intermediate versions.',
        'A single source of truth for dependency versions across the whole codebase.',
      ] },
      { t: 'warn', v: 'Monorepos do not scale for free — without a build orchestrator that caches and only rebuilds affected packages, CI times grow with the whole repo, and a naive setup runs every test on every change. They also demand discipline around access boundaries and versioning. Adopt the tooling (Turborepo, Nx) deliberately, not just the folder layout.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-managers', 'package-json', 'module-federation', 'semver'],
  },
  {
    term: 'package.json',
    slug: 'package-json',
    aliases: ['package json', 'manifest'],
    categories: ['Tooling'],
    short: 'The manifest describing a project’s metadata, dependencies, and scripts.',
    blocks: [
      { t: 'p', v: '<strong>package.json</strong> is the manifest at the root of a Node project. It describes the package — its name and version — and declares its dependencies, its runnable scripts, and metadata that tools and registries rely on. Nearly every JavaScript tool reads it to understand your project.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The package manager reads the <code>dependencies</code> and <code>devDependencies</code> fields (each a map of name to a semver range) to resolve and install packages. <code>scripts</code> defines named commands you run with <code>npm run &lt;name&gt;</code>. Fields like <code>type</code>, <code>main</code>, <code>module</code>, and <code>exports</code> tell Node and bundlers how to load the package and which module format it uses.' },
      { t: 'h', v: 'Key fields' },
      { t: 'code', caption: 'A representative package.json.', v: `{
  "name": "my-app",
  "version": "1.2.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^18.2.0"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}` },
      { t: 'h', v: 'Fields worth knowing' },
      { t: 'ul', v: [
        '<code>dependencies</code> vs <code>devDependencies</code> — runtime needs vs build/test-only tools.',
        '<code>scripts</code> — project commands; the lifecycle hooks <code>pre</code>/<code>post</code> run automatically around them.',
        '<code>type: "module"</code> — treats <code>.js</code> files as ES modules rather than CommonJS.',
        '<code>exports</code> — defines a package’s public entry points and can hide internal files.',
      ] },
      { t: 'warn', v: 'Misclassifying dependencies bites later: putting a runtime dependency in <code>devDependencies</code> means it is missing from a production install, while a build-only tool in <code>dependencies</code> bloats it. Also beware <code>scripts</code> from untrusted packages — install lifecycle hooks can execute arbitrary code on your machine.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-managers', 'semver', 'monorepo', 'dotenv'],
  },
  {
    term: 'Semantic versioning',
    slug: 'semver',
    aliases: ['semver', 'version ranges'],
    categories: ['Tooling'],
    short: 'A versioning scheme of MAJOR.MINOR.PATCH that signals the kind of change.',
    blocks: [
      { t: 'p', v: '<strong>Semantic versioning</strong> (SemVer) is a convention for version numbers of the form <code>MAJOR.MINOR.PATCH</code>, where each segment carries meaning. Increment the <em>patch</em> for backward-compatible bug fixes, the <em>minor</em> for backward-compatible new features, and the <em>major</em> for breaking changes. The number tells consumers what to expect from an upgrade.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Dependency ranges in <code>package.json</code> build on these rules. The caret <code>^1.2.3</code> allows any release that does not change the leftmost non-zero segment — so up to but not including <code>2.0.0</code> — accepting new features and fixes but not breaking changes. The tilde <code>~1.2.3</code> is tighter, allowing only patch updates within <code>1.2.x</code>. An exact <code>1.2.3</code> pins one version.' },
      { t: 'h', v: 'Reading ranges' },
      { t: 'code', caption: 'What common range specifiers permit.', v: `"1.2.3"   // exactly 1.2.3
"~1.2.3"  // >=1.2.3 and <1.3.0  (patch updates only)
"^1.2.3"  // >=1.2.3 and <2.0.0  (minor + patch)
"^0.2.3"  // >=0.2.3 and <0.3.0  (0.x: caret locks to minor!)
"*"       // any version (avoid in real projects)
">=1.2.0 <1.5.0"  // an explicit range` },
      { t: 'h', v: 'What each bump signals' },
      { t: 'ul', v: [
        'PATCH (<code>1.2.3 -&gt; 1.2.4</code>) — bug fixes only, safe to take.',
        'MINOR (<code>1.2.3 -&gt; 1.3.0</code>) — new, backward-compatible functionality.',
        'MAJOR (<code>1.2.3 -&gt; 2.0.0</code>) — breaking changes; expect to update your code.',
        'Pre-release tags (<code>1.0.0-beta.1</code>) sort before the final release.',
      ] },
      { t: 'warn', v: 'For <code>0.x</code> versions the rules shift — the package is declaring instability, so a caret <code>^0.2.3</code> locks to the <em>minor</em> (<code>0.2.x</code>) and even minor bumps may break you. And SemVer is a promise, not a guarantee: maintainers make mistakes, so a lockfile remains your real defense against an unexpected breaking release.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-json', 'package-managers', 'monorepo'],
  },
  {
    term: 'Environment variables',
    slug: 'dotenv',
    aliases: ['env vars', 'dotenv', '.env files'],
    categories: ['Tooling', 'Security'],
    short: 'Per-environment configuration kept out of code, often loaded from .env files.',
    blocks: [
      { t: 'p', v: '<strong>Environment variables</strong> hold configuration that changes between environments — API URLs, feature flags, keys — separately from your code, so the same build can run differently in development, staging, and production. In Node they are read from <code>process.env</code>; in development they are commonly loaded from a <code>.env</code> file.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A tool like <code>dotenv</code> (or built-in support in Vite, Next.js, and Node’s <code>--env-file</code>) reads a <code>.env</code> file at startup and populates <code>process.env</code> with its key-value pairs. In frontend builds the bundler <em>inlines</em> these values at build time: <code>import.meta.env.VITE_API_URL</code> is literally replaced with the string in the output. Because of that inlining, only variables with an explicit public prefix are exposed to client code.' },
      { t: 'h', v: 'A .env file and its use' },
      { t: 'code', caption: 'Define in .env, read in code — note the public prefix.', v: `# .env  (gitignored)
DATABASE_URL=postgres://localhost:5432/app
VITE_API_URL=https://api.example.com

// server-side (Node)
const db = process.env.DATABASE_URL;

// client-side (Vite inlines only VITE_-prefixed vars)
const api = import.meta.env.VITE_API_URL;` },
      { t: 'h', v: 'Conventions' },
      { t: 'ul', v: [
        'Keep <code>.env</code> out of version control (gitignore it) and commit a <code>.env.example</code> documenting the keys.',
        'Prefix client-exposed variables explicitly (<code>VITE_</code>, <code>NEXT_PUBLIC_</code>) so secrets are not leaked by default.',
        'Use real environment variables (not files) in production, injected by your host or secrets manager.',
        'Separate files per environment (<code>.env.development</code>, <code>.env.production</code>) where the tool supports it.',
      ] },
      { t: 'warn', v: 'Anything inlined into a frontend bundle is public — a "secret" placed in a <code>VITE_</code>/<code>NEXT_PUBLIC_</code> variable ends up in the shipped JavaScript for anyone to read. Real secrets (database passwords, private API keys) must live only on the server. And never commit a populated <code>.env</code>; leaked keys are a common source of breaches.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['package-json', 'package-managers', 'vite', 'tsconfig'],
  },
];
