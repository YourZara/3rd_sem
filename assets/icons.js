'use strict';
// Outline symbols share a 24-unit grid.
const symbols = {
  home: '<path d="m3 10 9-7.5 9 7.5v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  library: '<path d="M3 4v16M7 4v16m4-14v14m4-16 6 15M3 9h4m8-2 3-1"/>',
  paper: '<path d="M14 2H6a2 2 0 0 0-2 2v16q0 2 2 2h12q2 0 2-2V8zm0 0v6h6M8 12h8m-8 4h6"/>',
  cards: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M5 5h14M8 2h8m-7 12 2.5 2.5 5-5"/>',
  bookmark: '<path d="M7 3h10a2 2 0 0 1 2 2v16l-7-4.5L5 21V5a2 2 0 0 1 2-2Z"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
  pin: '<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5zm4 2v5q6 5 12 0v-5m4-2v7"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  go: '<path d="M6 18 18 6M6 6h12v12"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  shuffle: '<path d="M3 6h1c7 0 8 12 15 12h2l-3-3m0 6 3-3M3 18h1q3 0 5-3m6-7q2-2 4-2h2l-3-3m0 6 3-3"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  maths: '<path d="M18 7V4H5l8 8-8 8h13v-3" stroke-width="2.2"/>',
  english: '<path d="M20.5 10.5c0 4-4 7.5-9 7.5q-2 0-3.8-.6L3 20l1.5-5a7 7 0 0 1-2-4.5c0-4 4-7.5 9-7.5s9 3.5 9 7.5zM7 9h9m-9 3h5"/>',
  graphics: '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5"/>',
  data: '<path d="M4 20V9m6 11V4m6 16V8m5 12V13" stroke-width="2.6"/>',
  toc: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m6 15 4-7m4 0 4 7M8 18h8"/>',
  micro: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 5V2m6 3V2M9 22v-3m6 3v-3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  ellipse: '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-32 12 12)"/><path d="M12 2v20M2 12h20" stroke-dasharray="2 3"/>',
  lab: '<path d="M9 3h6m-5 0v8L4 20q0 1 2 1h12q2 0 2-1l-6-9V3M8 15h8"/>'
};
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
}

// Small subject illustrations, drawn on the same isometric grid.
const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
function plot() {
  function curve(u, v) {
    const x = u * 8 + v * 5;
    const z = 24 * Math.sin(u / 2.45 + v / 5) * Math.cos(v / 3.4);
    return (82 + x).toFixed(1) + ',' + (48 + 2.8*v - 1.1*u - z).toFixed(1);
  }
  const lines = reverse => repeat(19, i => {
    const points = repeat(37, j => (reverse ? curve(j/2-9, i-9) : curve(i-9, j/2-9)) + ' ');
    return `<polyline points="${points}" />`;
  });
  return `<g stroke-width=".93">${lines(false)}${lines(true)}</g>`;
}
function block(x, y, w, h) {
  const d = w/2;
  return `<g transform="translate(${x} ${y})" fill="currentColor">
    <path fill-opacity=".1" d="M0 0l${w} ${-d} ${w} ${d} -${w} ${d}z"/>
    <path fill-opacity=".21" d="M0 0l${w} ${d}v${h}l-${w} ${-d}z"/>
    <path fill-opacity=".38" d="M${w} ${d}l${w} ${-d}v${h}l-${w} ${d}z"/></g>`;
}
const drawings = {
  maths: plot(),
  english: `<g stroke-width="1.5"><path d="M4 90q12-9 25-7t23-7q4-4 2-6t-8 4q-12 14 4 11t18 1"/>
    <path fill="currentColor" fill-opacity=".13" d="M63 79Q83 13 140 7l-8 21-10 6 8-1q-10 16-22 22l-11 2 7 2Q85 68 72 71Z"/>
    <path d="M56 90q39-53 75-76m-52 47 1-15m5 9 4-22m3 14 5-20m1 13 5-16m1 10 7-16m-31 44 17-5m-11-2 26-8m-20 1 28-10m-19 0 24-10m-15 2 15-7"/>
    <path d="M98 80h12l4 6v17H91V86Zm-1-5h14v5H97zM95 88h14M96 93v5" fill="currentColor" fill-opacity=".11"/></g>`,
  graphics: `<path stroke-dasharray="3 4" d="M3 70 139 2M7 48l116 58M90 3v93M44 24v82M10 97l137-69M46 9l104 52"/>
    ${block(46,31,37,41)}
    <path d="M46 72l37-18 37 18M83 54V12" stroke-dasharray="3 3"/>
    <path opacity=".7" d="M65 82V41l37-19M101 82V41L65 22m-19 29 37 19 37-19"/>
    ${[[46,31],[46,72],[83,12],[83,49],[83,91],[120,31],[120,72]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`).join('')}`,
  data: `<path d="m5 78 56 28 95-47M25 88l95-47M45 98l95-47M79 97 23 69m76 18L43 59m76 18L63 49m76 18L83 39" opacity=".5"/>
    ${repeat(4,i=>block(23+i*25,70-[16,29,39,59][i],10,[16,29,39,59][i]+10-i*2))}
    <path d="m15 49 25-20 27 5 16-17 34-13" stroke-width="2"/>
    ${[[15,49],[40,29],[67,34],[83,17],[117,4]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`).join('')}`,
  toc: `<g stroke-width="1.6"><path d="M8 67h19m-5-4 6 4-6 4M48 56q10-22 24-23m-5-3 6 3-4 6m27 1q17 4 20 21m-5-4 5 5 3-7m-16 21q-28 8-50-5m1 6-2-7 7-1M78 21C61-1 108-2 91 21m-2-7 1 8 7-3"/>
    <circle cx="40" cy="67" r="13" fill="currentColor" fill-opacity=".14"/><circle cx="85" cy="33" r="13" fill="currentColor" fill-opacity=".14"/>
    <circle cx="116" cy="75" r="15" fill="currentColor" fill-opacity=".14"/><circle cx="116" cy="75" r="11"/>
    <path stroke-dasharray="2 4" d="M39 53V34h26m22 15v29M26 84v12h59"/></g>`,
  micro: `<g stroke-width="1.2">${repeat(6,i=>`<path d="M${30+i*6} ${53+i*3}l-18 9v14m${20+i*6} ${-36+i*3} -16-8V19m${103-i*6} ${31+i*3} 22 11v11M${109-i*6} ${42-i*3}l20-10V14"/>`)}
    ${block(32,44,44,13)}${block(47,39,29,4)}
    ${repeat(8,i=>`<path stroke-width="2" d="m${36+5*i} ${53+2.5*i} -7 3.5v5l-5 2.5m${92-5*i} ${-11+2.5*i} 7 3.5v5l5 2.5"/>`)}
    <circle cx="67" cy="40" r="2" fill="currentColor"/></g>`
};
function drawing(name) {
  return `<svg aria-hidden="true" class="drawing" viewBox="0 0 148 104" fill="none" stroke="currentColor"
    stroke-linecap="round" stroke-linejoin="round" stroke-width="1.25">${drawings[name]}</svg>`;
}
