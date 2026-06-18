// Analytics loaders. Kept as an external file (not inline <script> tags) so they
// execute under the app's strict CSP script-src 'self' WITHOUT needing
// 'unsafe-inline'. The CSP (index.html <meta>, public/_headers, vercel.json)
// allowlists only the Microsoft Clarity and Google Analytics domains these load.

// --- Microsoft Clarity (project x94475233e) ---
(function (c, l, a, r, i, t, y) {
  c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
  t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
  y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
})(window, document, 'clarity', 'script', 'x94475233e');

// --- Google Analytics 4 (gtag.js) ---
// TODO: replace with your Measurement ID (looks like G-XXXXXXXXXX). Until a real
// ID is set, GA stays dormant so we never fire a broken request.
var GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
if (GA_MEASUREMENT_ID.indexOf('G-') === 0 && GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX') {
  var ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_MEASUREMENT_ID;
  document.head.appendChild(ga);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
}
