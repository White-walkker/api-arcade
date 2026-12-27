const paths = {
  pad: '<path d="M8.5 6h7c2.8-2 5.2 1.2 5.7 4.4l1 5.2c.8 5-3 5-5 2l-1.7-2H8.4l-1.6 2c-2.1 3-5.9 3-5.1-2l1-5.2C3.4 7.2 5.8 4 8.5 6Z"/><path d="M6 10.7h4M8 8.7v4M15 11.5h.2M17.6 9.3h.2"/>',
  terminal: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  book: '<path d="M12 6v15c-3.5-2.6-7.5-2.6-10-2V4c3-.9 6.5-.5 10 2Zm0 0c3.5-2.5 7-2.9 10-2v15c-2.5-.6-6.5-.6-10 2"/>',
  help: '<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1-1.5 2.4m0 3h.01"/>',
  mute: '<path d="M11 4 5 9H2v6h3l6 5ZM16 10l5 5m0-5-5 5"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  circle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  play: '<path fill="currentColor" stroke="currentColor" d="m6 4 13 8-13 8Z"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r=".8"/>',
  braces: '<path d="M9 3H8a3 3 0 0 0-3 3v3a3 3 0 0 1-3 3 3 3 0 0 1 3 3v3a3 3 0 0 0 3 3h1m6-18h1a3 3 0 0 1 3 3v3a3 3 0 0 0 3 3 3 3 0 0 0-3 3v3a3 3 0 0 1-3 3h-1"/>',
  bulb: '<path d="M9 18h6m-5 3h4m-5-6c0-2-3-2.7-3-6.5a6 6 0 1 1 12 0c0 3.8-3 4.5-3 6.5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9q0 2 2 2"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
  download: '<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>',
  sliders: '<path d="M4 7h3m4 0h9M4 17h9m4 0h3"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  send: '<path d="m3 5 7 7-7 7m10 0h8"/>',
  info: '<circle cx="12" cy="12" r="9.4"/><path d="M12 11v5m0-9v.2"/>',
  spark: '<path d="m9 3 2.2 6.7L18 12l-6.8 2.3L9 21l-2.2-6.7L1 12l5.8-2.3ZM19 3v5m-2.5-2.5h5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
};
const icon = (n, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]}</svg>`;
const ink = {
  k: '#1b1531',
  w: '#fff6ef',
  l: '#d4c8ff',
  v: '#a97aff',
  p: '#7754de',
  b: '#573ba5',
  n: '#342764',
  c: '#7ee9ff',
  a: '#55a1ff',
  d: '#3962bd',
  g: '#70edb0',
  t: '#25bda4',
  j: '#16806e',
  r: '#ff6b82',
  h: '#ff9fc7',
  m: '#d9466a',
  x: '#95295b',
  y: '#ffdf63',
  o: '#ffa33c',
  s: '#c5612e',
  u: '#ffeeba',
  f: '#aca5d7',
  z: '#655f99'
};
const sprites = {
  star: ['......y......', '.....yuy.....', '.....ywy.....', '....yuwuy....', 'yyyyuuyyyyyyy', 'oyuuuyyyyyyyo', '.oyuyyyyyyyo.', '..oyyyyyyyo..', '...yyyyyyy...', '..oyyyoyyyo..', '..oyyo.oyyo..', '..oo.....oo..'],
  bowl: ['...l..l.....yy.', '..w..w....yy..o', '...l..l.yy..oo.', '.......y..oo...', '...gg.yyuoyy...', '..gtgoyowwwuy..', '.yyyoyywwywwgy.', 'wwwwwwwwwwwwwww', 'lwwwwwwwwwwwwwl', '.rrrrrrrrrrrrm.', '.mhhrrrrrrrmmx.', '..mrrrrrrmmmx..', '...xmmmmmmmx...', '.....lllll.....', '....wwwwwww....'],
  lens: ['....lllll......', '..llwwwwwll....', '.lwwccccccwl...', '.lwccwwcccal...', 'lwccwcccaaaal..', 'lwcccccaaaadl..', 'lwccaacaaaadl..', 'lwccaaaaadddl..', '.laaaaaddddl...', '.lladdddddllv..', '..llfffffllvvb.', '....lllll..vvp.', '............vvp', '.............vp', '..............b'],
  filter: ['ggggggggggggggg', 'gwwwwwwwwwwwwgg', 'tgggggggggggggt', '.tggggggggggtt.', '..tggggggggtt..', '...tggggggtt...', '....tggggtt....', '.....tggtt.....', '.....tggtt.....', '.....tggtt.....', '.....tggtt.....', '.....tggt......', '.....tgt.......', '.....tt........'],
  box: ['......ooo......', '....oouuyoo....', '..ooyyyyuuyoo..', 'oouuyyyyyyuuyoo', 'yyyuuuyyouuoooo', 'yyyyyuuuuoooooo', 'owyoyyuuoouuoss', 'owyoyyyooouuoss', 'owyoyyyooouuoss', 'oyyyyyyooooooss', 'oyyyyyyooooooss', '..oyyyyooooss..', '....oyyooss....', '......ss.......'],
  receipt: ['..ww.ww.ww.ww..', '..wwwwwwwwwww..', '..wlllllllwfl..', '..wlvppppplfl..', '..wlwwwwwwlfl..', '..wlvpppwwlfl..', '..wlwwwwwwlfl..', '..wlvppppplfl..', '..wlwwwwwwlfl..', '..wlvvpwvvlfl..', '..wlwwwwwwlfl..', '..wlwwwwwwlfl..', '..wwwwwwwwwwl..', '..wl.ll.ll.wl..'],
  pencil: ['..........hh...', '.........hrrh..', '........hrrrmh.', '.......llrrmmx.', '......ywwlmmx..', '.....yuywllx...', '....yuyyoll....', '...yuyyoo......', '..yuyyoo.......', '.uuyyoo........', '.uuuyoo........', '.wuuus.........', 'zzuus..........', 'zzzs...........'],
  bin: ['.....rrrrr.....', '....rh...mr....', '.rrrrrrrrrrrrr.', 'hrrrrrrrrrrrrrm', 'mmmmmmmmmmmmmmm', '..hrrrrrrrrrm..', '..hrwrhrwrhrm..', '..hrwrhrwrhrm..', '..hrwrhrwrhrm..', '..hrwrhrwrhrm..', '..hrwrhrwrhrm..', '..hrrrrrrrrrm..', '...mmmmmmmmm...'],
  key: ['.........yyyy..', '........yuuyyy.', '.......yuyoyyyo', '.......yuoo..yo', '.......yyy..oyo', '.......yyy..oyo', '......yyyoyyyyo', '.....yuyoyyyyo.', '....yuyoo.ooo..', '...yuyoo.......', '..yuyyyo.......', '.yuyoyoo.......', 'yuyoooo........', 'yyyyo..........', 'oyyyo..........'],
  bug: ['...g.......g...', '....tgggggt....', '....ggggggg....', '...gggwgwggg...', '..tgggggggggt..', 'g..rrrrrrrrr..g', '.trrrrmrrrrrrt.', '..rhxrmrrxxrr..', 'ttmrxrmrrxxrmtt', '..mrrrmrrrrrm..', '.tmrrxmrrxrrmt.', 'gj.mrxmrrxrm.jg', '....mmrmmmm....', '.....xxxxx.....'],
  trophy: ['..yyyyyyyyyyy..', '..yuwyyyyyyoO..', 'yoyuyyyyyyyoooy', 'y.yuyyyyyyyo..o', 'y.yuyyyyyyyo..o', 'o.yyuyyyyyoo..o', '.oyyyyyyyyoooo.', '..ooyyyyyooo...', '....oyyyoo.....', '......yo.......', '.....uyyo......', '....uyyyyo.....', '...ssssssss....', '..oooooyoooo...', '..sooyyyyoss...', '..ssssssssss...']
};
function pixel(n, w = 28) {
  const rows = sprites[n],
    width = Math.max(...rows.map(s => s.length));
  return `<svg width="${w}" height="${w}" viewBox="0 0 ${width} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rows.map((row, y) => [...row].map((c, x) => c === '.' ? '' : `<rect x="${x}" y="${y}" width="1" height="1" fill="${ink[c.toLowerCase()]}"/>`).join('')).join('')}</svg>`;
}
const sleeper = `<svg viewBox="0 0 75 43" width="112" height="65" shape-rendering="crispEdges" aria-hidden="true">
<path fill="#302b53" d="M17 39h40v2H17z"/><path fill="#6353ac" d="M21 9h27v2h3v2h2v21h-2v2h-4v3h-4v-3H28v3h-4v-3h-3v-2h-2V11h2Z"/>
<path fill="#a68afa" d="M21 9h26v2h2v21h-2v2H21v-2h-2V11h2Z"/><path fill="#d9caff" d="M21 9h26v2H21v2h-2v-2h2Z"/>
<path fill="#6d54bd" d="M21 14h26v16H21z"/><path fill="#241d47" d="M23 14h22v2h2v11h-2v1H23v-1h-1V16h1Z"/>
<path fill="#c9b3ff" d="M26 19h2v2h3v-2h1v3h-6zm11 0h1v2h3v-2h2v3h-6zm-4 5h3v1h-3Z"/><path fill="#ff9ecb" d="M25 23h3v1h-3zm16 0h3v1h-3Z"/><path fill="#6249a4" d="M23 30h2v2h-2zm4 0h2v2h-2zm11 0h7v2h-7Z"/>
<g class="zzz" fill="#b69af7"><path d="M51 6h6v2h-2v2h-2v1h4v2h-6v-3h2V8h-2zM60 0h8v2h-2v2h-2v2h-2v1h6v2h-8V5h2V3h2V2h-4Z"/></g>
<path fill="#a58af8" d="M10 16h2v2h2v2h-2v2h-2v-2H8v-2h2zm50 10h2v2h2v2h-2v2h-2v-2h-2v-2h2zM4 31h2v2H4zm65-13h2v2h-2zM16 5h2v2h-2z"/></svg>`;
