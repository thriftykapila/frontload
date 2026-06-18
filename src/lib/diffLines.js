// Minimal line-level diff (LCS). Returns a flat list of rows:
//   { type: 'same' | 'add' | 'del', text }
// 'del' = present in `a` (your code) but not `b` (fixed)
// 'add' = present in `b` (fixed) but not `a`
export function diffLines(aStr, bStr) {
  const a = String(aStr).replace(/\n$/, '').split('\n');
  const b = String(bStr).replace(/\n$/, '').split('\n');
  const n = a.length;
  const m = b.length;
  // LCS table
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const rows = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      rows.push({ type: 'same', text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: 'del', text: a[i] });
      i++;
    } else {
      rows.push({ type: 'add', text: b[j] });
      j++;
    }
  }
  while (i < n) { rows.push({ type: 'del', text: a[i] }); i++; }
  while (j < m) { rows.push({ type: 'add', text: b[j] }); j++; }
  return rows;
}
