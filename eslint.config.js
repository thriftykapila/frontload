import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import react from 'eslint-plugin-react';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'node_modules/**', 'src/lib/runner.worker.js'] },
  {
    ...js.configs.recommended,
    files: ['src/**/*.{js,jsx}'],
    plugins: { 'react-hooks': reactHooks, react },
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, React: 'readonly', process: 'readonly' },
    },
    rules: {
      'no-undef': 'error',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // make ESLint aware that JSX (<Foo/>) counts as using the `Foo` binding
      'react/jsx-uses-vars': 'error',
      'react/jsx-uses-react': 'off',
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
      'no-empty': 'off', 'no-cond-assign': 'off', 'no-control-regex': 'off', 'no-prototype-builtins': 'off',
      'no-useless-escape': 'off', 'no-constant-condition': 'off', 'no-irregular-whitespace': 'off',
    },
  },
  {
    // test files + jsdom setup get test + browser + node globals
    files: ['src/**/*.test.{js,jsx}', 'src/__tests__/**/*.{js,jsx}', 'vitest.config.js'],
    languageOptions: {
      globals: {
        ...globals.browser, ...globals.node,
        describe: 'readonly', it: 'readonly', expect: 'readonly', vi: 'readonly',
        beforeEach: 'readonly', afterEach: 'readonly', beforeAll: 'readonly', afterAll: 'readonly',
      },
    },
  },
];
