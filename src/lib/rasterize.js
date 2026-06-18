// Best-effort pixel comparison for CSS challenges.
// Rasterizes the fixed-canvas HTML via an SVG <foreignObject> into a canvas,
// then compares the candidate render to the target. This can be blocked by
// canvas tainting in some browsers — callers must handle a thrown error and
// fall back to the visual (slider / blend) diff.

function rewriteBody(html) {
  // CSS Battle code styles the `body` (the canvas). In foreignObject there is
  // no body, so retarget body styles to our wrapper element.
  return String(html).replace(/\bbody\b/g, '.ffmroot');
}

function svgUrl(html, w, h) {
  const safe = rewriteBody(html);
  const doc =
    '<div xmlns="http://www.w3.org/1999/xhtml" class="ffmroot" style="width:' +
    w +
    'px;height:' +
    h +
    'px;position:relative;overflow:hidden;background:#fff">' +
    safe +
    '</div>';
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    '" height="' +
    h +
    '"><foreignObject x="0" y="0" width="100%" height="100%">' +
    doc +
    '</foreignObject></svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('render-failed'));
    img.src = url;
  });
}

async function toImageData(html, w, h) {
  const img = await loadImage(svgUrl(html, w, h));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h); // may throw if tainted
}

// Returns { score: number(0-100), heatmap: dataURL }
export async function scoreMatch(userHtml, solutionHtml, w, h) {
  const [a, b] = await Promise.all([toImageData(userHtml, w, h), toImageData(solutionHtml, w, h)]);
  const da = a.data;
  const db = b.data;
  const total = w * h;
  const tol = 28; // per-channel tolerance
  let matched = 0;

  const heat = document.createElement('canvas');
  heat.width = w;
  heat.height = h;
  const hctx = heat.getContext('2d');
  const hImg = hctx.createImageData(w, h);
  const hd = hImg.data;

  for (let i = 0; i < da.length; i += 4) {
    const dr = Math.abs(da[i] - db[i]);
    const dg = Math.abs(da[i + 1] - db[i + 1]);
    const dbb = Math.abs(da[i + 2] - db[i + 2]);
    const ok = dr <= tol && dg <= tol && dbb <= tol;
    if (ok) {
      matched++;
      hd[i] = 0; hd[i + 1] = 0; hd[i + 2] = 0; hd[i + 3] = 0; // transparent
    } else {
      // tint mismatch red, stronger with bigger difference
      const mag = Math.min(255, 90 + (dr + dg + dbb) / 3);
      hd[i] = 255; hd[i + 1] = 60; hd[i + 2] = 60; hd[i + 3] = mag;
    }
  }
  hctx.putImageData(hImg, 0, 0);
  const score = Math.round((matched / total) * 1000) / 10;
  return { score, heatmap: heat.toDataURL('image/png') };
}
