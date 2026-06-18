// Additional CSS Battle–style challenges, merged into cssChallenges.
// Each renders on a fixed canvas (no JS). Solutions are one working answer;
// shorter answers score better. Keep markup minimal.
export const cssChallengesMore = [
  {
    id: 'circle',
    title: 'Bullseye Dot',
    difficulty: 'Warm-up',
    width: 400,
    height: 300,
    colors: ['#f2d49b', '#c0392b'],
    prompt: 'A single solid circle, 140 across, dead-centre on a warm sand canvas. Your introduction to border-radius.',
    hints: [
      'border-radius: 50% turns a square into a circle.',
      'A 140×140 circle centres at left 130, top 80 on a 400×300 canvas.',
      'You can also centre with flexbox on the body and skip the maths.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #f2d49b; }\n  /* one 140px #c0392b circle, centred */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #f2d49b; }\n  div {\n    position: absolute; top: 80px; left: 130px;\n    width: 140px; height: 140px; border-radius: 50%;\n    background: #c0392b;\n  }\n</style>',
  },
  {
    id: 'halfmoon',
    title: 'Half & Half',
    difficulty: 'Warm-up',
    width: 400,
    height: 300,
    colors: ['#34495e', '#ecf0f1'],
    prompt: 'Split the canvas exactly in two — left half dark slate, right half off-white. One element, one gradient.',
    hints: [
      'A hard-stop linear-gradient makes a crisp edge: two colours meeting at 50% with no blend.',
      'linear-gradient(to right, A 50%, B 50%) gives a sharp midpoint.',
      'Apply it to the body background and you need no elements at all.',
    ],
    starter: '<style>\n  body { margin: 0; }\n  /* left half #34495e, right half #ecf0f1 */\n</style>',
    solution:
      '<style>\n  body {\n    margin: 0; height: 300px;\n    background: linear-gradient(to right, #34495e 50%, #ecf0f1 50%);\n  }\n</style>',
  },
  {
    id: 'stripes',
    title: 'Deck Chair',
    difficulty: 'Easy',
    width: 400,
    height: 300,
    colors: ['#e67e22', '#fdf2e2'],
    prompt: 'Even vertical stripes across the whole canvas: alternating warm orange and cream, 40px wide each. Repeating gradients earn their keep here.',
    hints: [
      'repeating-linear-gradient lets you define one period and tile it.',
      'Two hard stops at 0–40px and 40–80px make a 40px orange + 40px cream period.',
      'to right keeps the stripes vertical.',
    ],
    starter: '<style>\n  body { margin: 0; }\n  /* 40px alternating #e67e22 / #fdf2e2 vertical stripes */\n</style>',
    solution:
      '<style>\n  body {\n    margin: 0; height: 300px;\n    background: repeating-linear-gradient(\n      to right,\n      #e67e22 0 40px,\n      #fdf2e2 40px 80px\n    );\n  }\n</style>',
  },
  {
    id: 'pill',
    title: 'Capsule',
    difficulty: 'Easy',
    width: 400,
    height: 300,
    colors: ['#1abc9c', '#0e3d36'],
    prompt: 'A horizontal pill — 240 wide, 90 tall, fully rounded ends — centred on a teal field. Learn how large border-radius clamps to a stadium shape.',
    hints: [
      'A border-radius at or above half the height gives perfectly round ends.',
      'border-radius: 45px (half of 90) caps the ends of a 90px-tall box.',
      'Centre a 240×90 box at left 80, top 105.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #1abc9c; }\n  /* 240x90 #0e3d36 pill, centred, rounded ends */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #1abc9c; }\n  div {\n    position: absolute; top: 105px; left: 80px;\n    width: 240px; height: 90px; border-radius: 45px;\n    background: #0e3d36;\n  }\n</style>',
  },
  {
    id: 'checker',
    title: 'Four Square',
    difficulty: 'Medium',
    width: 400,
    height: 300,
    colors: ['#2d2d2d', '#f5b700'],
    prompt: 'A 2×2 checkerboard filling the canvas: top-left and bottom-right dark, the other two amber. A clean job for CSS Grid.',
    hints: [
      'display: grid with two equal columns and rows splits the canvas into quarters.',
      'grid-template-columns: 1fr 1fr and grid-template-rows: 1fr 1fr.',
      'Cells fill in order: colour them dark, amber, amber, dark.',
    ],
    starter: '<div class="g">\n  <i></i><i></i><i></i><i></i>\n</div>\n<style>\n  body { margin: 0; }\n  /* 2x2 checkerboard: #2d2d2d and #f5b700 */\n</style>',
    solution:
      '<div class="g">\n  <i></i><i></i><i></i><i></i>\n</div>\n<style>\n  body { margin: 0; }\n  .g {\n    display: grid; width: 400px; height: 300px;\n    grid-template: 1fr 1fr / 1fr 1fr;\n  }\n  i:nth-child(1), i:nth-child(4) { background: #2d2d2d; }\n  i:nth-child(2), i:nth-child(3) { background: #f5b700; }\n</style>',
  },
  {
    id: 'target',
    title: 'Concentric Target',
    difficulty: 'Medium',
    width: 400,
    height: 300,
    colors: ['#fff4e6', '#e8590c', '#fff4e6'],
    prompt: 'Three concentric rings centred on the canvas using a single element — a radial gradient with hard colour stops. Outer cream, middle burnt-orange, inner cream.',
    hints: [
      'A radial-gradient with hard stops draws crisp rings, not a blend.',
      'radial-gradient(circle, A 0 40px, B 40px 80px, A 80px 120px) gives three bands.',
      'Centre the gradient with background-position or just use one full-canvas element.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #fff4e6; }\n  /* concentric rings via a radial-gradient with hard stops */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #fff4e6; }\n  div {\n    position: absolute; inset: 0;\n    background: radial-gradient(circle at 50% 50%,\n      #e8590c 0 40px,\n      #fff4e6 40px 70px,\n      #e8590c 70px 110px,\n      #fff4e6 110px);\n  }\n</style>',
  },
  {
    id: 'triangle',
    title: 'Up Arrow',
    difficulty: 'Medium',
    width: 400,
    height: 300,
    colors: ['#222f3e', '#10ac84'],
    prompt: 'A single upward-pointing triangle, centred, on a dark navy canvas. The classic border-triangle trick — no clip-path allowed this time.',
    hints: [
      'A zero-size element with thick transparent left/right borders and a coloured bottom border forms a triangle.',
      'Transparent left+right borders of N px and a bottom border of M px make a triangle 2N wide and M tall.',
      'Centre by positioning the element and accounting for its border width.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #222f3e; }\n  /* an upward #10ac84 triangle using borders, centred */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #222f3e; }\n  div {\n    position: absolute; top: 95px; left: 120px;\n    width: 0; height: 0;\n    border-left: 80px solid transparent;\n    border-right: 80px solid transparent;\n    border-bottom: 110px solid #10ac84;\n  }\n</style>',
  },
  {
    id: 'yinflag',
    title: 'Corner Fold',
    difficulty: 'Hard',
    width: 400,
    height: 300,
    colors: ['#ecf0f1', '#9b59b6', '#6c3483'],
    prompt: 'A white card filling the canvas with a folded purple corner in the top-right: a triangular flap (lighter purple) over a small darker shadow triangle. Built with two pseudo-elements, no extra markup.',
    hints: [
      'One element for the card; ::before and ::after for the two triangles in the corner.',
      'clip-path: polygon() is the cleanest way to cut triangles.',
      'Place both pseudo-elements at the top-right; the darker one slightly larger/below to read as a shadow.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; }\n  /* white canvas, folded purple top-right corner via ::before/::after */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; }\n  div {\n    position: absolute; inset: 0; background: #ecf0f1;\n  }\n  div::after, div::before {\n    content: ""; position: absolute; top: 0; right: 0;\n  }\n  div::before {\n    width: 96px; height: 96px; background: #6c3483;\n    clip-path: polygon(100% 0, 0 0, 100% 100%);\n  }\n  div::after {\n    width: 80px; height: 80px; background: #9b59b6;\n    clip-path: polygon(100% 0, 0 0, 100% 100%);\n  }\n</style>',
  },
];
