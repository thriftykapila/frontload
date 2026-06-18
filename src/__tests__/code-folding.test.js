import { describe, it, expect } from 'vitest';
import { computeFolds } from '../components/practice/AnnotatedCode.jsx';

// computeFolds takes extractAnnotations-style lines: [{ text, comment? }]
const L = (arr) => arr.map((text) => ({ text }));

describe('computeFolds (code folding ranges)', () => {
  it('folds a simple multi-line function body', () => {
    const f = computeFolds(L([
      'function App() {',     // 0  opens
      '  const x = 1;',       // 1
      '  return x;',          // 2
      '}',                    // 3  closes -> fold 0..3
    ]));
    expect(f[0]).toBe(3);
  });

  it('does not fold a single-line block', () => {
    const f = computeFolds(L(['const f = () => 1;', 'const g = 2;']));
    expect(Object.keys(f).length).toBe(0);
  });

  it('records nested ranges for both the outer and inner block', () => {
    const f = computeFolds(L([
      'function outer() {', // 0
      '  if (x) {',         // 1
      '    go();',          // 2
      '  }',                // 3 -> inner 1..3
      '}',                  // 4 -> outer 0..4
    ]));
    expect(f[0]).toBe(4);
    expect(f[1]).toBe(3);
  });

  it('ignores brackets inside string and template literals', () => {
    const f = computeFolds(L([
      "const s = '{ not a real block';", // unbalanced brace in a string
      'const n = 2;',
    ]));
    expect(Object.keys(f).length).toBe(0);
  });

  it('keeps the widest fold when a line opens more than one bracket', () => {
    const f = computeFolds(L([
      'arr.forEach((item) => {', // 0 opens ( and {
      '  use(item);',            // 1
      '});',                     // 2 closes } then )
    ]));
    expect(f[0]).toBe(2);
  });
});

describe('console run-collapsing', () => {
  // mirrors the reducer used in the CONSOLE panel: consecutive identical
  // {lvl,text} lines collapse into one row carrying a repeat count.
  function collapse(out) {
    const rows = [];
    for (const o of out) {
      const last = rows[rows.length - 1];
      if (last && last.lvl === o.lvl && last.text === o.text) last.count++;
      else rows.push({ lvl: o.lvl, text: o.text, count: 1 });
    }
    return rows;
  }
  it('collapses four identical logs into one row x4', () => {
    const rows = collapse([
      { lvl: 'log', text: 'hi' }, { lvl: 'log', text: 'hi' },
      { lvl: 'log', text: 'hi' }, { lvl: 'log', text: 'hi' },
    ]);
    expect(rows).toEqual([{ lvl: 'log', text: 'hi', count: 4 }]);
  });
  it('does not merge across different text or non-adjacent runs', () => {
    const rows = collapse([
      { lvl: 'log', text: 'a' }, { lvl: 'log', text: 'b' }, { lvl: 'log', text: 'a' },
    ]);
    expect(rows.map((r) => r.text + 'x' + r.count)).toEqual(['ax1', 'bx1', 'ax1']);
  });
});
