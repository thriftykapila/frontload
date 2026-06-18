// Testing glossary — unit, integration, and end-to-end testing terms, plus the
// tools and techniques that support them (Jest, Vitest, Testing Library,
// Playwright, Cypress) for senior frontend interview prep. Each entry is its own
// indexable page: a short one-line definition (used in the index list and as the
// SEO meta description), a body of authored blocks, optional deep-links into the
// practice drills, and a few related-term cross-links. All prose is original and
// cross-checked against the documented behaviour of the relevant tools; no text
// is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryTesting = [
  {
    term: 'Unit testing',
    slug: 'unit-testing',
    aliases: ['unit test', 'unit tests'],
    categories: ['Testing'],
    short: 'Testing the smallest pieces of code in isolation from the rest.',
    blocks: [
      { t: 'p', v: 'A <strong>unit test</strong> exercises the smallest meaningful piece of behaviour — a single function, module, or component — in isolation from its collaborators. It feeds known inputs, runs the unit, and asserts on the output, with dependencies stubbed out so a failure points at one place.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each test follows the same shape: <em>arrange</em> the inputs and any fakes, <em>act</em> by calling the unit, then <em>assert</em> the result. Because the unit is isolated, the test is fast and deterministic — it does not touch the network, the disk, or a real database. A runner collects every test, executes them (often in parallel), and reports which assertions passed.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Arrange–act–assert on a pure helper.', v: `import { describe, it, expect } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('strips punctuation', () => {
    expect(slugify('Whats up?!')).toBe('whats-up');
  });
});` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Pure functions and business logic — the highest-value, lowest-cost tests you can write.',
        'Edge cases and error paths that are awkward to reach through the full UI.',
        'Regression guards: lock in a fixed bug so it cannot quietly return.',
        'The broad base of the test pyramid — many cheap unit tests, fewer slow end-to-end ones.',
      ] },
      { t: 'warn', v: 'Over-isolating creates brittle tests. If every collaborator is mocked, the test verifies your <em>mocks</em>, not real behaviour, and refactors break it even when the output is unchanged. Test through the public interface and reserve mocks for genuinely external dependencies.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['integration-testing', 'jest', 'vitest', 'pure-function'],
  },
  {
    term: 'Integration testing',
    slug: 'integration-testing',
    aliases: ['integration test', 'integration tests'],
    categories: ['Testing'],
    short: 'Verifying that several units work correctly together as a group.',
    blocks: [
      { t: 'p', v: 'An <strong>integration test</strong> checks that several units cooperate correctly when wired together — a component plus the hook it calls plus the data layer behind it, for example. It catches the bugs that live in the <em>seams</em> between units, which unit tests miss precisely because they stub those seams out.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Rather than mocking every collaborator, an integration test exercises a real slice of the system and fakes only the true boundaries — typically the network and the clock. On the frontend that often means rendering a component subtree with real child components and a mocked HTTP layer, then asserting on what the user would actually see.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A component, its data fetching, and the network boundary working together.', v: `import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from './test/server';
import { UserCard } from './UserCard';

it('renders the fetched user name', async () => {
  server.use(
    http.get('/api/user/1', () =>
      HttpResponse.json({ id: 1, name: 'Ada' })
    )
  );

  render(<UserCard id={1} />);

  expect(await screen.findByText('Ada')).toBeInTheDocument();
});` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'A component that fetches data, manages state, and renders the result.',
        'Form flows: validation, submission, and the success or error rendering that follows.',
        'Anything where the bug is more likely in the wiring than in a single function.',
        'The middle layer of the test pyramid — fewer than unit tests, far more than end-to-end.',
      ] },
      { t: 'warn', v: 'The boundary between unit and integration is fuzzy, and arguing the label wastes time. What matters is mocking only true externals (network, time, randomness) and letting your own modules run for real — a test that mocks half your own code is neither.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['unit-testing', 'e2e-testing', 'testing-library', 'mocking'],
  },
  {
    term: 'End-to-end testing',
    slug: 'e2e-testing',
    aliases: ['e2e', 'end to end testing', 'browser testing'],
    categories: ['Testing'],
    short: 'Driving the real app in a browser the way a user would.',
    blocks: [
      { t: 'p', v: 'An <strong>end-to-end (E2E) test</strong> drives the whole application the way a real user does — launching an actual browser, clicking, typing, and navigating against a running build with a real (or near-real) backend. It is the highest-fidelity test you can write, and the slowest.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A driver such as Playwright or Cypress controls a real browser through an automation protocol. The test scripts a user journey — visit a page, fill a form, submit, assert on the resulting page — and the framework waits for elements and navigations to settle so the steps stay in sync with the app. Because everything is real, a passing E2E test is strong evidence the flow actually works.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A login journey driven through a real browser with Playwright.', v: `import { test, expect } from '@playwright/test';

test('user can log in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Password').fill('correct-horse');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Critical revenue or sign-up flows that must never break (checkout, login, onboarding).',
        'Journeys that cross multiple pages and rely on real navigation and persistence.',
        'Smoke tests against a deployed environment to catch integration and config failures.',
        'The narrow top of the test pyramid — a handful of the most important paths, not everything.',
      ] },
      { t: 'warn', v: 'E2E tests are slow and the most prone to flakiness — real timing, network, and animations introduce nondeterminism. Keep their number small, target only the highest-value journeys, and rely on auto-waiting rather than fixed sleeps to keep them stable.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['playwright', 'cypress', 'integration-testing', 'flaky-tests'],
  },
  {
    term: 'Jest',
    slug: 'jest',
    aliases: ['jestjs'],
    categories: ['Testing', 'Tooling'],
    short: 'A batteries-included JavaScript test runner with built-in mocking.',
    blocks: [
      { t: 'p', v: '<strong>Jest</strong> is a JavaScript testing framework that bundles a test runner, an assertion library (<code>expect</code>), built-in mocking, snapshot testing, and coverage into one tool. For years it has been the default for React and Node projects, prized for working out of the box with little configuration.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Jest discovers files matching a test pattern, runs each in its own isolated module sandbox, and executes them across a pool of worker processes for parallelism. It provides global helpers — <code>describe</code>, <code>it</code>/<code>test</code>, <code>expect</code>, and lifecycle hooks like <code>beforeEach</code> — and a rich matcher set. Its <code>jest.fn</code> and <code>jest.mock</code> APIs let you replace modules and assert on calls.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A mock function and a lifecycle hook in Jest.', v: `describe('cart total', () => {
  let onChange;

  beforeEach(() => {
    onChange = jest.fn();
  });

  it('notifies on each add', () => {
    const cart = createCart(onChange);
    cart.add({ price: 10 });
    cart.add({ price: 5 });

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(cart.total()).toBe(15);
  });
});` },
      { t: 'h', v: 'What comes in the box' },
      { t: 'ul', v: [
        'A runner with parallel workers and a watch mode that reruns affected tests.',
        '<code>expect</code> with a large matcher set, extendable via <code>expect.extend</code>.',
        'First-class mocking: <code>jest.fn</code>, <code>jest.spyOn</code>, and automatic module mocks.',
        'Snapshot testing and code coverage built in, with no extra packages.',
      ] },
      { t: 'warn', v: 'Jest runs tests in its own environment, not a real browser, and historically had rough edges with native ES modules and TypeScript that need transforms (Babel or ts-jest) configured. Newer projects often reach for Vitest, which is faster and aligns with a Vite/ESM toolchain — though the test-authoring API is deliberately near-identical.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['vitest', 'testing-library', 'mocking', 'snapshot-testing', 'code-coverage'],
  },
  {
    term: 'Vitest',
    slug: 'vitest',
    aliases: ['vite test'],
    categories: ['Testing', 'Tooling'],
    short: 'A fast Vite-native test runner with a Jest-compatible API.',
    blocks: [
      { t: 'p', v: '<strong>Vitest</strong> is a test runner built on top of Vite. It reuses your project’s existing Vite config and transform pipeline, runs natively on ES modules, and exposes an API that is intentionally close to Jest’s — so most Jest tests run with little or no change while starting up far faster.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Because Vitest shares Vite’s dev server and transform layer, it resolves and transforms test files using the same plugins, aliases, and TypeScript handling your app already uses — no separate Babel setup. It supports a Jest-style global API, hot-reloading watch mode, and parallel workers, and it can run tests in a JSDOM or happy-dom environment for DOM testing or in a real browser via its browser mode.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Vitest uses explicit imports (or globals) with Jest-style matchers.', v: `import { describe, it, expect, vi } from 'vitest';
import { fetchTitle } from './api';

describe('fetchTitle', () => {
  it('returns the document title', async () => {
    const get = vi.fn().mockResolvedValue({ title: 'Hello' });

    const title = await fetchTitle(get);

    expect(title).toBe('Hello');
    expect(get).toHaveBeenCalledOnce();
  });
});` },
      { t: 'h', v: 'Why teams pick it' },
      { t: 'ul', v: [
        'Shares one config and transform pipeline with the app — no duplicate toolchain.',
        'Native ESM and TypeScript support without extra transforms.',
        'A Jest-compatible API (<code>vi</code> mirrors <code>jest</code>) eases migration.',
        'Fast watch mode driven by Vite’s module graph reruns only what changed.',
      ] },
      { t: 'warn', v: 'Jest compatibility is close but not total — globals are off by default (enable <code>globals: true</code> or import from <code>vitest</code>), the mock namespace is <code>vi</code> not <code>jest</code>, and some Jest-specific config and matchers differ. Migration is usually small but rarely a literal find-and-replace.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['jest', 'testing-library', 'mocking', 'code-coverage'],
  },
  {
    term: 'Testing Library',
    slug: 'testing-library',
    aliases: ['react testing library', 'rtl', 'dom testing library'],
    categories: ['Testing', 'React'],
    short: 'Query and assert on the DOM the way a real user perceives it.',
    blocks: [
      { t: 'p', v: '<strong>Testing Library</strong> is a family of utilities (DOM Testing Library plus framework bindings like React Testing Library) for testing UI through the lens of a user. Its guiding principle: the more your tests resemble how the software is actually used, the more confidence they give. You query by visible text and accessible roles, not by internal implementation.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You <code>render</code> a component, then find elements with queries that mirror how a person locates them — <code>getByRole</code>, <code>getByLabelText</code>, <code>getByText</code>. You simulate interaction with <code>user-event</code>, and assert with matchers like <code>toBeInTheDocument</code>. Crucially it gives you no access to component internals (state, props), which forces tests to depend on observable behaviour, not on implementation that refactors freely.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Query by role and label, interact, then assert on what the user sees.', v: `import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';

it('increments on click', async () => {
  render(<Counter />);

  const button = screen.getByRole('button', { name: 'Increment' });
  await userEvent.click(button);

  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});` },
      { t: 'h', v: 'The query priority' },
      { t: 'ul', v: [
        'Prefer accessible queries: <code>getByRole</code> and <code>getByLabelText</code> — they double as an accessibility check.',
        'Fall back to <code>getByText</code> or <code>getByDisplayValue</code> for non-interactive content.',
        '<code>getBy</code> throws if absent, <code>queryBy</code> returns null (assert absence), <code>findBy</code> awaits async appearance.',
        'Use <code>getByTestId</code> only as a last resort when nothing user-facing identifies the element.',
      ] },
      { t: 'warn', v: 'Testing Library is not a test runner — it provides queries and rendering, but you still run it under Jest or Vitest. And reaching for <code>data-testid</code> or container queries everywhere defeats the point: you drift back to testing implementation, and the accessibility signal of role-based queries is lost.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['jest', 'vitest', 'integration-testing', 'mocking'],
  },
  {
    term: 'Mocking',
    slug: 'mocking',
    aliases: ['mock', 'mocks', 'stubbing'],
    categories: ['Testing'],
    short: 'Replacing a real dependency with a controllable stand-in for a test.',
    blocks: [
      { t: 'p', v: '<strong>Mocking</strong> is replacing a real dependency with a fake you control, so a test runs fast, stays deterministic, and can verify how the dependency was used. You mock the things you do not want to actually invoke — the network, time, randomness, a payment provider — not your own logic under test.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A mock function records every call: its arguments, how many times it ran, and what it returned. You program its return values (or rejections) up front, exercise the code, then assert on both the output and the recorded interactions. Module mocking goes further, swapping an entire imported module with a fake so the unit never reaches the real implementation.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Program a return value, then assert on how the mock was called.', v: `import { describe, it, expect, vi } from 'vitest';
import { notifyOnLowStock } from './stock';

it('alerts when stock drops below the threshold', () => {
  const send = vi.fn();

  notifyOnLowStock({ count: 2, threshold: 5 }, send);

  expect(send).toHaveBeenCalledTimes(1);
  expect(send).toHaveBeenCalledWith('Low stock: 2 left');
});` },
      { t: 'h', v: 'When to mock' },
      { t: 'ul', v: [
        'Network calls — intercept HTTP (a tool like MSW) so tests are offline and stable.',
        'Time and randomness — fake timers and a seeded random make nondeterministic code testable.',
        'Expensive or irreversible side effects — sending email, charging a card, writing to a real DB.',
        'Collaborators not under test, to isolate the unit you actually want to verify.',
      ] },
      { t: 'warn', v: 'Over-mocking is a classic trap: mock too much and you test your assumptions about a dependency rather than its real behaviour, so the suite stays green while production breaks. Prefer mocking at the true boundary (the network), and keep mocks in sync with the real contract.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['test-doubles', 'jest', 'vitest', 'unit-testing'],
  },
  {
    term: 'Snapshot testing',
    slug: 'snapshot-testing',
    aliases: ['snapshot', 'snapshots'],
    categories: ['Testing'],
    short: 'Record a serialized output once, then flag any later change to it.',
    blocks: [
      { t: 'p', v: '<strong>Snapshot testing</strong> records a serialized form of some output — a rendered component tree, an object, an API response — to a file on the first run, then on every later run compares the fresh output against the stored snapshot and fails if they differ. It is a fast way to catch unexpected changes without writing explicit assertions for every field.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The first time a snapshot assertion runs, the runner serializes the value and writes it to a snapshot file committed alongside the test. On subsequent runs it serializes again and diffs. A mismatch fails the test; if the change was intended, you re-run with an update flag to overwrite the stored snapshot with the new output.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'An inline snapshot keeps the expected value next to the test.', v: `import { it, expect } from 'vitest';
import { buildConfig } from './config';

it('produces the default config', () => {
  expect(buildConfig()).toMatchInlineSnapshot();
  // After the first run the serialized object is written into the call above,
  // and any future change to buildConfig will make this assertion fail.
});` },
      { t: 'h', v: 'Where it fits' },
      { t: 'ul', v: [
        'Stable, serializable output: configuration objects, generated markup, error messages.',
        'Guarding large structures where listing every field by hand would be tedious.',
        'Inline snapshots keep small expected values right next to the test for readability.',
        'Catching unintended changes during refactors of pure, deterministic code.',
      ] },
      { t: 'warn', v: 'Snapshots rot easily. Large, churn-prone component snapshots get blindly updated when they fail — reviewers rubber-stamp the diff — so they stop catching bugs and become noise. Keep snapshots small and intentional, and reach for explicit assertions when you can name the exact thing you care about.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['jest', 'vitest', 'testing-library', 'unit-testing'],
  },
  {
    term: 'Code coverage',
    slug: 'code-coverage',
    aliases: ['coverage', 'test coverage'],
    categories: ['Testing'],
    short: 'A measure of how much of your code the test suite actually runs.',
    blocks: [
      { t: 'p', v: '<strong>Code coverage</strong> measures how much of your source code is executed while the tests run, reported as percentages across several dimensions. It tells you what your suite definitely does <em>not</em> exercise — a useful signal for finding blind spots, but a poor proxy for how good the tests are.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The runner instruments your code — adding counters to each line, branch, and function — then records which counters fire during the run. Tools like Istanbul (built into Jest and available in Vitest via c8) aggregate this into a report. You can set thresholds that fail the build if coverage drops below a floor.' },
      { t: 'h', v: 'The four metrics' },
      { t: 'ul', v: [
        '<strong>Statements</strong> — what fraction of statements executed at least once.',
        '<strong>Branches</strong> — both sides of each <code>if</code>, ternary, and short-circuit. The most revealing of the four.',
        '<strong>Functions</strong> — what fraction of declared functions were called.',
        '<strong>Lines</strong> — like statements but counted per source line.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Enforce a coverage floor in the Vitest config.', v: `import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      thresholds: { branches: 80, functions: 80, lines: 80 },
    },
  },
});` },
      { t: 'warn', v: 'High coverage proves code <em>ran</em>, not that it was <em>verified</em> — you can execute every line while asserting nothing. Chasing 100% drives developers to write low-value tests for trivial code and to test private internals. Treat coverage as a flashlight for gaps, not a target to game.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['jest', 'vitest', 'unit-testing', 'test-driven-development'],
  },
  {
    term: 'Test-driven development',
    slug: 'test-driven-development',
    aliases: ['tdd', 'red green refactor'],
    categories: ['Testing', 'Patterns'],
    short: 'Write a failing test first, make it pass, then refactor.',
    blocks: [
      { t: 'p', v: '<strong>Test-driven development</strong> (TDD) is a workflow where you write a failing test <em>before</em> the code that satisfies it. You work in tiny cycles — define the next bit of behaviour as a test, write just enough code to pass, then clean up — letting the tests drive the design rather than being bolted on afterwards.' },
      { t: 'h', v: 'The red–green–refactor cycle' },
      { t: 'ol', v: [
        '<strong>Red</strong> — write a small test for behaviour that does not exist yet; watch it fail.',
        '<strong>Green</strong> — write the simplest code that makes the test pass, even if it is crude.',
        '<strong>Refactor</strong> — improve the code (and tests) now that the green suite protects you.',
        'Repeat for the next slice of behaviour, keeping each loop a few minutes long.',
      ] },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Step one: a failing test that defines the next behaviour.', v: `import { it, expect } from 'vitest';
import { romanToInt } from './roman';

// RED: romanToInt does not exist yet, so this fails first.
it('converts a simple numeral', () => {
  expect(romanToInt('III')).toBe(3);
});

// GREEN comes next: write the minimal romanToInt to satisfy this,
// then add the subtractive-notation test and let it drive more code.` },
      { t: 'h', v: 'Why practise it' },
      { t: 'ul', v: [
        'Forces you to specify behaviour precisely before writing the implementation.',
        'Yields a comprehensive suite as a by-product, with coverage that follows real requirements.',
        'Encourages small, testable units and decoupled design.',
        'The failing-test-first step proves the test can actually fail, avoiding false confidence.',
      ] },
      { t: 'warn', v: 'TDD is a design discipline, not a religion. It shines for logic with clear inputs and outputs and struggles for exploratory UI or rapidly changing requirements, where writing tests first can ossify a design you have not figured out yet. Use it where it pays, and do not let dogma block progress.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['unit-testing', 'code-coverage', 'jest', 'vitest'],
  },
  {
    term: 'Playwright',
    slug: 'playwright',
    aliases: ['playwright test', 'microsoft playwright'],
    categories: ['Testing', 'Tooling'],
    short: 'A modern browser-automation framework for end-to-end testing.',
    blocks: [
      { t: 'p', v: '<strong>Playwright</strong> is an end-to-end testing framework that drives real browsers — Chromium, Firefox, and WebKit — through a single API. It is known for reliable auto-waiting, fast parallel execution, and tooling like a code generator, a trace viewer, and built-in screenshot and video capture.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Playwright launches a browser and controls it over an automation protocol. Its <em>locators</em> describe elements declaratively, and every action — click, fill, assertion — automatically waits for the element to be present, visible, and actionable before proceeding, which removes most of the manual-sleep flakiness of older tools. Tests run out of process in parallel across browser projects.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Web-first assertions auto-retry until the condition is met.', v: `import { test, expect } from '@playwright/test';

test('adds an item to the cart', async ({ page }) => {
  await page.goto('/products/42');
  await page.getByRole('button', { name: 'Add to cart' }).click();

  // expect(locator) retries until the badge updates, no manual wait needed.
  await expect(page.getByTestId('cart-count')).toHaveText('1');
});` },
      { t: 'h', v: 'What stands out' },
      { t: 'ul', v: [
        'Cross-browser: one suite runs against Chromium, Firefox, and WebKit.',
        'Auto-waiting locators and web-first assertions that retry, cutting flakiness.',
        'Out-of-process architecture and isolated browser contexts enable fast parallelism.',
        'Strong debugging: codegen, the trace viewer, and automatic screenshots and video on failure.',
      ] },
      { t: 'warn', v: 'E2E tests are still the slowest and most fragile layer even with auto-waiting. Lean on role- and label-based locators rather than brittle CSS selectors, isolate state between tests so they do not interfere, and keep the E2E suite focused on critical journeys instead of duplicating unit-level coverage.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['cypress', 'e2e-testing', 'flaky-tests', 'testing-library'],
  },
  {
    term: 'Cypress',
    slug: 'cypress',
    aliases: ['cypress.io'],
    categories: ['Testing', 'Tooling'],
    short: 'A browser-based end-to-end and component testing tool with live debugging.',
    blocks: [
      { t: 'p', v: '<strong>Cypress</strong> is an end-to-end and component testing tool that runs inside the browser alongside your app. Its interactive test runner shows commands executing in real time with time-travel snapshots, which makes debugging unusually direct — you can hover a step and see exactly what the page looked like then.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Cypress executes its test code in the same browser run loop as the application, giving it tight access to the DOM and network. Commands are chained and queued rather than awaited; each command retries its built-in assertions until they pass or time out, so explicit sleeps are rarely needed. It can stub network requests, control time, and seed state through that same in-browser access.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Chained commands with built-in retry-until-pass assertions.', v: `describe('search', () => {
  it('shows matching results', () => {
    cy.visit('/search');
    cy.get('[data-cy=query]').type('keyboard');
    cy.get('[data-cy=submit]').click();

    cy.get('[data-cy=result]').should('have.length.greaterThan', 0);
    cy.contains('Mechanical keyboard').should('be.visible');
  });
});` },
      { t: 'h', v: 'Strengths and trade-offs' },
      { t: 'ul', v: [
        'A real-time runner with time-travel snapshots for each command — excellent debugging.',
        'Automatic retry of assertions reduces flaky waits.',
        'Component testing mode mounts a single component in the browser, blurring into integration testing.',
        'Historically Chromium-focused; multi-tab and cross-origin scenarios are more constrained than Playwright’s.',
      ] },
      { t: 'warn', v: 'Running in the browser run loop is also Cypress’s constraint: its command-queue model is not real async/await, mixing the two trips people up, and multiple tabs or true cross-origin flows are awkward. For broad cross-browser parallel suites, teams often weigh Playwright instead.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['playwright', 'e2e-testing', 'flaky-tests', 'integration-testing'],
  },
  {
    term: 'Test doubles',
    slug: 'test-doubles',
    aliases: ['test double', 'spy', 'stub', 'fake', 'dummy'],
    categories: ['Testing', 'Patterns'],
    short: 'The family of stand-ins — stubs, spies, fakes, mocks — used in tests.',
    blocks: [
      { t: 'p', v: '<strong>Test double</strong> is the umbrella term for any object that stands in for a real dependency in a test. "Mock" is often used loosely for all of them, but the catalogue distinguishes several kinds by what they actually do — and using the precise word communicates intent.' },
      { t: 'h', v: 'The catalogue' },
      { t: 'ul', v: [
        '<strong>Dummy</strong> — passed only to fill a parameter; never actually used.',
        '<strong>Stub</strong> — returns canned answers so the code under test has something to consume.',
        '<strong>Spy</strong> — a stub that also records how it was called, for later inspection.',
        '<strong>Mock</strong> — pre-programmed with expectations; it asserts it was called correctly.',
        '<strong>Fake</strong> — a working but simplified implementation, like an in-memory database.',
      ] },
      { t: 'h', v: 'State vs behaviour verification' },
      { t: 'p', v: 'Stubs and fakes support <em>state verification</em>: you let the code run and assert on the resulting output or state. Mocks and spies support <em>behaviour verification</em>: you assert on the interactions themselves — what was called, with which arguments, how many times. Behaviour verification is powerful but couples the test to <em>how</em> the code works, so use it sparingly.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A spy records calls; a stub supplies a canned return.', v: `import { it, expect, vi } from 'vitest';
import { retryOnce } from './retry';

it('retries a failing call exactly once', async () => {
  // Stub behaviour: fail first, then succeed.
  const task = vi
    .fn()
    .mockRejectedValueOnce(new Error('boom'))
    .mockResolvedValueOnce('ok');

  const result = await retryOnce(task);

  expect(result).toBe('ok');
  expect(task).toHaveBeenCalledTimes(2); // spying on the interaction
});` },
      { t: 'warn', v: 'Leaning on mocks (behaviour verification) for everything makes tests fragile: they break when you refactor internals even though the output is unchanged. Prefer stubs and state verification where you can, and reserve interaction assertions for cases where the call itself is the behaviour that matters (e.g. an analytics event must fire).' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['mocking', 'unit-testing', 'jest', 'vitest'],
  },
  {
    term: 'Flaky tests',
    slug: 'flaky-tests',
    aliases: ['flakiness', 'flaky', 'intermittent tests'],
    categories: ['Testing'],
    short: 'Tests that pass and fail nondeterministically without code changes.',
    blocks: [
      { t: 'p', v: 'A <strong>flaky test</strong> is one that passes and fails inconsistently against the same code — green on one run, red on the next, with nothing changed. Flakiness is corrosive: it trains the team to ignore red builds, hiding the occasional <em>real</em> failure in the noise.' },
      { t: 'h', v: 'Common causes' },
      { t: 'ul', v: [
        '<strong>Timing</strong> — fixed <code>sleep</code> waits that are sometimes too short, or asserting before async work settles.',
        '<strong>Shared state</strong> — tests that leak data and pass or fail depending on order.',
        '<strong>Real network or time</strong> — unmocked requests, dates, and <code>Math.random()</code>.',
        '<strong>Animations and focus</strong> — interacting with elements mid-transition or before they are actionable.',
      ] },
      { t: 'h', v: 'How to fix it' },
      { t: 'p', v: 'Replace fixed sleeps with explicit waits for a condition — the element appears, the request resolves — which is what auto-waiting locators and <code>findBy</code> queries do for you. Isolate state so each test sets up and tears down its own world, mock the network and the clock to remove real nondeterminism, and run tests in random order to surface hidden coupling early.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Wait for a condition instead of a fixed delay.', v: `import { render, screen } from '@testing-library/react';
import { Profile } from './Profile';

it('shows the loaded name', async () => {
  render(<Profile id={1} />);

  // Flaky: assumes the fetch resolves within 100ms.
  // await new Promise((r) => setTimeout(r, 100));
  // expect(screen.getByText('Ada')).toBeInTheDocument();

  // Stable: wait until the element actually appears.
  expect(await screen.findByText('Ada')).toBeInTheDocument();
});` },
      { t: 'warn', v: 'Reflexively retrying a flaky test until it passes hides the defect rather than fixing it — and the underlying nondeterminism may also exist in production. Quarantine a flaky test if you must keep the build green, but treat each one as a real bug to diagnose, not paper over.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['e2e-testing', 'playwright', 'cypress', 'mocking'],
  },
];
