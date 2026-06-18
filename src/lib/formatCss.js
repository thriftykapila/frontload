// Reformat a CSS string to one declaration per line with consistent
// indentation, so challenge stylesheets read cleanly in the editor instead of
// cramming every rule onto a single line. Brace-depth aware (handles @media
// nesting) and comment-safe. Idempotent: running it on already-formatted CSS
// produces the same result.
export function formatCss(css) {
  if (!css || typeof css !== 'string') return css || '';
  const s = css.replace(/\s+/g, ' ').trim();
  let out = '';
  let indent = 0;
  let buf = '';
  const pad = () => '  '.repeat(indent);
  for (let i = 0; i < s.length; i++) {
    // keep comments intact (a ';' or '{' inside a comment must not split)
    if (s[i] === '/' && s[i + 1] === '*') {
      const end = s.indexOf('*/', i + 2);
      const stop = end === -1 ? s.length : end + 2;
      const pre = buf.trim();
      if (pre) { out += pad() + pre + '\n'; buf = ''; }
      out += pad() + s.slice(i, stop) + '\n';
      i = stop - 1;
      continue;
    }
    const ch = s[i];
    if (ch === '{') {
      out += pad() + buf.trim() + ' {\n';
      buf = '';
      indent++;
    } else if (ch === '}') {
      const t = buf.trim();
      if (t) out += pad() + t + (t.endsWith(';') ? '' : ';') + '\n';
      buf = '';
      indent = Math.max(0, indent - 1);
      out += pad() + '}\n';
    } else if (ch === ';') {
      const t = buf.trim();
      if (t) out += pad() + t + ';\n';
      buf = '';
    } else {
      buf += ch;
    }
  }
  const tail = buf.trim();
  if (tail) out += pad() + tail + '\n';
  return out.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
