// Turn a solution's own comments into hover annotations.
//
// Full-line `// …` comments are LIFTED OUT of the displayed code and attached
// as a note to the next code line (consecutive comment lines merge into one
// note). The code then reads clean, with the explanation revealed on hover —
// the pattern in the reference design. Block comments (`/* … */`, JSDoc) are
// kept inline and flagged so the renderer can colour them without relying on
// per-line highlighting (which can't see across newlines).
//
// Returns: { lines: [{ text, comment }], notes: { [lineIndex]: string } }
export function extractAnnotations(code) {
  const src = (code || '').replace(/\n+$/, '').split('\n');
  const lines = [];
  const notes = {};
  let pending = [];
  let inBlock = false;

  const flushPending = (idx) => {
    if (pending.length && idx >= 0) {
      notes[idx] = (notes[idx] ? notes[idx] + ' ' : '') + pending.join(' ');
    }
    pending = [];
  };

  for (const raw of src) {
    const trimmed = raw.trim();

    if (inBlock) {
      lines.push({ text: raw, comment: true });
      if (trimmed.indexOf('*/') !== -1) inBlock = false;
      continue;
    }
    // a block comment that opens and doesn't close on this line
    if (/^\/\*/.test(trimmed) && trimmed.indexOf('*/') === -1) {
      lines.push({ text: raw, comment: true });
      inBlock = true;
      continue;
    }
    // single-line block comment kept inline
    if (/^\/\*.*\*\/$/.test(trimmed)) {
      lines.push({ text: raw, comment: true });
      continue;
    }
    // full-line // comment → becomes an annotation for the next code line
    const m = trimmed.match(/^\/\/\s?(.*)$/);
    if (m) {
      const t = m[1].trim();
      if (t) pending.push(t.replace(/\.$/, '') + '.');
      continue;
    }
    // blank line: keep it, but don't let it swallow a pending note
    const idx = lines.length;
    lines.push({ text: raw, comment: false });
    if (trimmed !== '') flushPending(idx);
  }
  // any trailing comment with no following code attaches to the last line
  flushPending(lines.length - 1);

  // drop leading/trailing blank lines for a tidy block
  while (lines.length && lines[0].text.trim() === '' && !notes[0]) lines.shift();
  while (lines.length && lines[lines.length - 1].text.trim() === '') lines.pop();

  return { lines, notes };
}

export function hasAnnotations(code) {
  const { notes } = extractAnnotations(code);
  return Object.keys(notes).length > 0;
}
