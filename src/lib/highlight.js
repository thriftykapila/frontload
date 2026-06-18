// Tiny dependency-free syntax highlighter. The scanner consumes the entire
// input contiguously, so the concatenated (escaped) token text equals the
// escaped source — which keeps the editor overlay perfectly aligned with the
// textarea. Tokens are coloured via theme CSS variables (see index.css).

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch',
  'case', 'break', 'continue', 'new', 'typeof', 'instanceof', 'in', 'of', 'this', 'class',
  'extends', 'super', 'import', 'export', 'from', 'as', 'default', 'try', 'catch', 'finally',
  'throw', 'async', 'await', 'yield', 'delete', 'void', 'null', 'undefined', 'true', 'false',
  'NaN', 'Infinity', 'static', 'get', 'set',
]);

const isIdStart = (c) => /[A-Za-z_$]/.test(c);
const isId = (c) => /[A-Za-z0-9_$]/.test(c);
const isDigit = (c) => c >= '0' && c <= '9';

function span(cls, text) {
  return cls ? '<span class="tok-' + cls + '">' + esc(text) + '</span>' : esc(text);
}

export function highlightJS(code) {
  let i = 0;
  const n = code.length;
  let out = '';
  while (i < n) {
    const c = code[i];
    // line comment
    if (c === '/' && code[i + 1] === '/') {
      let j = i + 2;
      while (j < n && code[j] !== '\n') j++;
      out += span('com', code.slice(i, j));
      i = j;
      continue;
    }
    // block comment
    if (c === '/' && code[i + 1] === '*') {
      let j = i + 2;
      while (j < n && !(code[j] === '*' && code[j + 1] === '/')) j++;
      j = Math.min(n, j + 2);
      out += span('com', code.slice(i, j));
      i = j;
      continue;
    }
    // string / template literal
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === q) { j++; break; }
        j++;
      }
      out += span('str', code.slice(i, j));
      i = j;
      continue;
    }
    // number
    if (isDigit(c) || (c === '.' && isDigit(code[i + 1]))) {
      let j = i + 1;
      while (j < n && /[0-9a-fA-FxXeE._]/.test(code[j])) j++;
      out += span('num', code.slice(i, j));
      i = j;
      continue;
    }
    // identifier / keyword / component / function
    if (isIdStart(c)) {
      let j = i + 1;
      while (j < n && isId(code[j])) j++;
      const word = code.slice(i, j);
      let cls = '';
      if (KEYWORDS.has(word)) cls = 'key';
      else if (/^[A-Z]/.test(word)) cls = 'tag';
      else {
        let k = j;
        while (k < n && /\s/.test(code[k])) k++;
        if (code[k] === '(') cls = 'fn';
      }
      out += span(cls, word);
      i = j;
      continue;
    }
    out += esc(c);
    i++;
  }
  return out;
}

export function highlightCSS(code) {
  let i = 0;
  const n = code.length;
  let out = '';
  while (i < n) {
    const c = code[i];
    if (c === '/' && code[i + 1] === '*') {
      let j = i + 2;
      while (j < n && !(code[j] === '*' && code[j + 1] === '/')) j++;
      j = Math.min(n, j + 2);
      out += span('com', code.slice(i, j));
      i = j;
      continue;
    }
    if (c === '"' || c === "'") {
      const q = c;
      let j = i + 1;
      while (j < n) {
        if (code[j] === '\\') { j += 2; continue; }
        if (code[j] === q) { j++; break; }
        j++;
      }
      out += span('str', code.slice(i, j));
      i = j;
      continue;
    }
    if (c === '@') {
      let j = i + 1;
      while (j < n && /[A-Za-z-]/.test(code[j])) j++;
      out += span('key', code.slice(i, j));
      i = j;
      continue;
    }
    if (c === '#' || isDigit(c) || (c === '.' && isDigit(code[i + 1]))) {
      let j = i + 1;
      while (j < n && /[0-9a-fA-F.%a-z]/.test(code[j])) j++;
      out += span('num', code.slice(i, j));
      i = j;
      continue;
    }
    if (/[A-Za-z-]/.test(c)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9-]/.test(code[j])) j++;
      const word = code.slice(i, j);
      let k = j;
      while (k < n && /\s/.test(code[k])) k++;
      out += span(code[k] === ':' ? 'prop' : '', word);
      i = j;
      continue;
    }
    out += esc(c);
    i++;
  }
  return out;
}

export function highlightHTML(code) {
  let i = 0;
  const n = code.length;
  let out = '';
  while (i < n) {
    const c = code[i];
    // comment
    if (code.startsWith('<!--', i)) {
      let j = code.indexOf('-->', i + 4);
      j = j === -1 ? n : j + 3;
      out += span('com', code.slice(i, j));
      i = j;
      continue;
    }
    // tag
    if (c === '<') {
      let j = i + 1;
      while (j < n && code[j] !== '>') j++;
      j = Math.min(n, j + 1);
      const raw = code.slice(i, j);
      const tagName = (raw.match(/^<\/?\s*([A-Za-z][A-Za-z0-9-]*)/) || [])[1] || '';
      // emit '<', '/', tag name (amber), then attributes
      let inner = raw;
      let prefix = '';
      const lt = inner.indexOf('<') === 0 ? '<' : '';
      inner = inner.slice(1, inner.length - 1); // strip < >
      let slash = '';
      if (inner[0] === '/') { slash = '/'; inner = inner.slice(1); }
      const nameMatch = inner.match(/^\s*[A-Za-z][A-Za-z0-9-]*/);
      let name = nameMatch ? nameMatch[0] : '';
      let rest = inner.slice(name.length);
      // highlight attributes inside rest: name= and "strings"
      let ra = '';
      let p = 0;
      while (p < rest.length) {
        const ch = rest[p];
        if (ch === '"' || ch === "'") {
          let q = p + 1;
          while (q < rest.length && rest[q] !== ch) q++;
          q = Math.min(rest.length, q + 1);
          ra += span('str', rest.slice(p, q));
          p = q;
        } else if (/[A-Za-z-]/.test(ch)) {
          let q = p + 1;
          while (q < rest.length && /[A-Za-z0-9-]/.test(rest[q])) q++;
          ra += span('prop', rest.slice(p, q));
          p = q;
        } else {
          ra += esc(ch);
          p++;
        }
      }
      out += esc(lt + slash) + span('tag', name) + ra + esc('>');
      i = j;
      // embedded <style> → CSS
      if (/^style$/i.test(tagName) && slash === '') {
        const close = code.toLowerCase().indexOf('</style', i);
        const end = close === -1 ? n : close;
        out += highlightCSS(code.slice(i, end));
        i = end;
      }
      continue;
    }
    out += esc(c);
    i++;
  }
  return out;
}

export function highlight(code, lang) {
  if (lang === 'css') return highlightCSS(code);
  if (lang === 'html') return highlightHTML(code);
  return highlightJS(code);
}
