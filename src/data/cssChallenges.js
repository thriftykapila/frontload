// CSS Battle–style challenges. Each renders on a fixed canvas (width × height).
// `solution` is a complete, working HTML+CSS snippet that paints the target;
// `starter` gives the canvas background so the candidate can eyedrop + build.
// Code authored without ${} so it nests safely in template literals.

import { cssChallengesMore } from './cssChallengesMore.js';
const cssChallengesBase = [
  {
    id: 'square',
    title: 'Dead Centre',
    difficulty: 'Warm-up',
    width: 400,
    height: 300,
    colors: ['#6c9a92', '#2c3e50'],
    prompt:
      'A single dark square, 120×120, perfectly centred on a sea-green canvas. The classic first CSS Battle — get comfortable with absolute centring.',
    hints: [
      'The canvas is 400×300, so a 120×120 box centres at left 140, top 90.',
      'Absolute positioning with no positioned ancestor places the box relative to the canvas itself.',
      'You could also centre with flexbox on the body.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #6c9a92; }\n  /* centre a 120x120 #2c3e50 square */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #6c9a92; }\n  div {\n    position: absolute;\n    top: 90px; left: 140px;\n    width: 120px; height: 120px;\n    background: #2c3e50;\n  }\n</style>',
  },
  {
    id: 'split',
    title: 'Split Personality',
    difficulty: 'Warm-up',
    width: 400,
    height: 300,
    colors: ['#e07a5f', '#3d405b'],
    prompt: 'Slice the canvas corner to corner: a terracotta and a navy triangle meeting on the diagonal.',
    hints: [
      'One full-canvas box on top of a coloured body is enough.',
      'clip-path: polygon(0 0, 100% 0, 0 100%) keeps the top-left triangle and drops the rest.',
      'inset: 0 makes a box fill its positioned canvas.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #e07a5f; }\n  /* cut a #3d405b triangle across the diagonal */\n</style>',
    solution:
      '<div></div>\n<style>\n  body { margin: 0; background: #e07a5f; }\n  div {\n    position: absolute; inset: 0;\n    background: #3d405b;\n    clip-path: polygon(0 0, 100% 0, 0 100%);\n  }\n</style>',
  },
  {
    id: 'plus',
    title: 'Plus One',
    difficulty: 'Easy',
    width: 400,
    height: 300,
    colors: ['#34435a', '#f6c945'],
    prompt: 'A fat yellow plus sign, centred on a slate background. Two overlapping bars do the job.',
    hints: [
      'A vertical bar 60 wide, 200 tall, centred horizontally (left 170).',
      'A horizontal bar 200 wide, 60 tall, centred vertically (top 120).',
      'They overlap in the middle — order does not matter since they share a colour.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #34435a; }\n  /* build a #f6c945 plus from two bars */\n</style>',
    solution:
      '<div class="v"></div>\n<div class="h"></div>\n<style>\n  body { margin: 0; background: #34435a; }\n  div { position: absolute; background: #f6c945; }\n  .v { top: 50px; left: 170px; width: 60px; height: 200px; }\n  .h { top: 120px; left: 100px; width: 200px; height: 60px; }\n</style>',
  },
  {
    id: 'bullseye',
    title: 'Bullseye',
    difficulty: 'Easy',
    width: 400,
    height: 300,
    colors: ['#f2ebd9', '#d36a4c', '#2c3e50'],
    prompt: 'Three concentric squares: cream canvas, a 200 terracotta square, and a 100 navy square dead centre.',
    hints: [
      'Centre everything with display:flex; align-items:center; justify-content:center on the body.',
      'The middle square can be a ::after pseudo-element of the terracotta box.',
      'Nesting + flex avoids hand-computing every offset.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; height: 300px; background: #f2ebd9; }\n  /* concentric #d36a4c (200) then #2c3e50 (100) */\n</style>',
    solution:
      '<div></div>\n<style>\n  body {\n    margin: 0; height: 300px;\n    display: flex; align-items: center; justify-content: center;\n    background: #f2ebd9;\n  }\n  div {\n    width: 200px; height: 200px; background: #d36a4c;\n    display: flex; align-items: center; justify-content: center;\n  }\n  div::after {\n    content: ""; width: 100px; height: 100px; background: #2c3e50;\n  }\n</style>',
  },
  {
    id: 'corners',
    title: 'Four Corners',
    difficulty: 'Medium',
    width: 400,
    height: 300,
    colors: ['#1d3557', '#e63946'],
    prompt: 'A red quarter-circle tucked into each corner of a deep-blue canvas.',
    hints: [
      'A 120 circle whose centre sits on a corner shows only a quarter inside the canvas.',
      'Pull each circle half-off the edge: e.g. top:-60px; left:-60px.',
      'overflow is clipped to the canvas, so the rest of each circle simply disappears.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #1d3557; }\n  /* a #e63946 quarter-circle in each corner */\n</style>',
    solution:
      '<div class="a"></div>\n<div class="b"></div>\n<div class="c"></div>\n<div class="d"></div>\n<style>\n  body { margin: 0; background: #1d3557; }\n  div { position: absolute; width: 120px; height: 120px; border-radius: 50%; background: #e63946; }\n  .a { top: -60px; left: -60px; }\n  .b { top: -60px; right: -60px; }\n  .c { bottom: -60px; left: -60px; }\n  .d { bottom: -60px; right: -60px; }\n</style>',
  },
  {
    id: 'arrows',
    title: 'Inbound Arrows',
    difficulty: 'Medium',
    width: 400,
    height: 300,
    colors: ['#6f9a93', '#dcdcdc', '#3a4a61'],
    prompt:
      'Two large light triangles point inward from the left and right edges, with a tall dark diamond floating in the centre. (This is the target from the brief.)',
    hints: [
      'Each triangle is a 200×300 box clipped to a triangle whose apex is the middle of the canvas.',
      'Left: clip-path: polygon(0 0, 100% 50%, 0 100%). Right: polygon(100% 0, 0 50%, 100% 100%).',
      'The diamond is an 80×140 box clipped to polygon(50% 0, 100% 50%, 50% 100%, 0 50%), centred at left 160, top 80.',
    ],
    starter: '<div></div>\n<style>\n  body { margin: 0; background: #6f9a93; }\n  /* two #dcdcdc triangles + a centred #3a4a61 diamond */\n</style>',
    solution:
      '<div class="l"></div>\n<div class="r"></div>\n<div class="d"></div>\n<style>\n  body { margin: 0; background: #6f9a93; }\n  div { position: absolute; }\n  .l { top: 0; left: 0; width: 200px; height: 300px; background: #dcdcdc;\n       clip-path: polygon(0 0, 100% 50%, 0 100%); }\n  .r { top: 0; right: 0; width: 200px; height: 300px; background: #dcdcdc;\n       clip-path: polygon(100% 0, 0 50%, 100% 100%); }\n  .d { top: 80px; left: 160px; width: 80px; height: 140px; background: #3a4a61;\n       clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }\n</style>',
  },
];

export const cssChallenges = cssChallengesBase.concat(cssChallengesMore);
