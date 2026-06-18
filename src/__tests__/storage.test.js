import { describe, it, expect } from 'vitest';
import { validateImport, SCHEMA_VERSION } from '../lib/storage.js';

describe('storage import validation', () => {
  it('rejects junk and foreign files', () => {
    expect(validateImport(null).ok).toBe(false);
    expect(validateImport('nope').ok).toBe(false);
    expect(validateImport({ app: 'somethingelse', data: {} }).ok).toBe(false);
    expect(validateImport({ app: 'frontload' }).ok).toBe(false); // missing data
  });

  it('rejects corrupt JSON-typed values', () => {
    const r = validateImport({ app: 'frontload', data: { ffm_settings_v1: 'not-json{' } });
    expect(r.ok).toBe(false);
  });

  it('accepts a valid envelope and strips unknown keys', () => {
    const data = {
      ffm_settings_v1: JSON.stringify({ confetti: false }),
      ffm_theme: 'light',
      evil_key: 'gotcha',
    };
    const r = validateImport({ app: 'frontload', version: 1, data });
    expect(r.ok).toBe(true);
    expect(r.data.ffm_theme).toBe('light');
    expect('evil_key' in r.data).toBe(false);
  });

  it('rejects an envelope carrying no owned data', () => {
    expect(validateImport({ app: 'frontload', data: { evil_key: 'x' } }).ok).toBe(false);
  });

  it('exposes a numeric schema version', () => {
    expect(typeof SCHEMA_VERSION).toBe('number');
  });
});
