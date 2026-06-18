// Zero-cost printing: render an HTML fragment into a hidden iframe and invoke
// the browser's native print dialog (which includes "Save as PDF"). Using an
// iframe avoids popup blockers and never disturbs the live document.

const BASE_CSS = `
  *{box-sizing:border-box}
  body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#111;margin:28px;line-height:1.5}
  h1{font-size:22px;margin:0 0 2px}
  h2{font-size:15px;margin:20px 0 8px;border-bottom:1px solid #ddd;padding-bottom:4px}
  h3{font-size:13px;margin:14px 0 4px}
  p{margin:6px 0;font-size:12.5px} ul{margin:6px 0 6px 18px;font-size:12.5px} li{margin:2px 0}
  .muted{color:#666;font-size:11px;margin-top:0}
  .lead-in{color:#444}
  pre{background:#f6f6f4;border:1px solid #e4e4e0;border-radius:8px;padding:10px 12px;overflow:auto;
      font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.55;white-space:pre-wrap}
  code{font-family:ui-monospace,Menlo,Consolas,monospace}
  pre .c{color:#6a8759;font-style:italic}
  pre .k,pre .f,pre .n,pre .s,pre .o,pre .v,pre .p{color:#111}
  .card{border:1px solid #e8e8e4;border-radius:10px;padding:12px 14px;margin:10px 0;break-inside:avoid}
  .card .ic{display:none}
  .sec-head{display:flex;gap:10px;align-items:baseline} .sec-num{font-weight:700;color:#ff9500}
  .sec-sub{color:#555;font-size:12px}
  .bar{height:8px;background:#eee;border-radius:5px;overflow:hidden;margin:3px 0 10px}
  .bar > span{display:block;height:100%;background:#ff9500}
  .row{display:flex;justify-content:space-between;align-items:baseline;font-size:12.5px;margin-top:10px}
  .row b{font-weight:600}
  .chip{display:inline-block;border:1px solid #d9b3b3;color:#a33;border-radius:10px;padding:1px 7px;font-size:11px;margin:3px 4px 0 0}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}
  @media print{ body{margin:14mm} a{color:#111;text-decoration:none} .card{break-inside:avoid} }
`;

export function printHTML(title, bodyHTML, extraCSS = '') {
  try {
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0';
    document.body.appendChild(f);
    const d = f.contentWindow.document;
    d.open();
    d.write(
      '<!doctype html><html><head><meta charset="utf-8"><title>' +
        title +
        '</title><style>' + BASE_CSS + extraCSS + '</style></head><body>' +
        bodyHTML +
        '</body></html>'
    );
    d.close();
    const run = () => {
      try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* ignore */ }
      setTimeout(() => { try { document.body.removeChild(f); } catch (e) { /* ignore */ } }, 1500);
    };
    setTimeout(run, 300);
    return true;
  } catch (e) {
    return false;
  }
}
