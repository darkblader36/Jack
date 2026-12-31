// Jack: personaje vectorial por piezas. Cada parámetro es animable.
// Origen (0,0) = centro de la cabeza. Radio de cabeza ~200.
const OUT = '#120d26', CREAM = '#fff6df';
let uid = 0;

const HEAD = 'M0,-168 C60,-172 118,-152 152,-112 C178,-80 188,-42 190,-8 Q206,18 236,34 Q214,48 200,48 Q208,76 222,96 Q190,104 166,102 C136,150 72,176 0,176 C-72,176 -136,150 -166,102 Q-190,104 -222,96 Q-208,76 -200,48 Q-214,48 -236,34 Q-206,18 -190,-8 C-188,-42 -178,-80 -152,-112 C-118,-152 -60,-172 0,-168 Z';
const EAR = 'M22,-140 C46,-196 84,-242 128,-264 Q146,-270 155,-252 C180,-196 194,-130 184,-50 Z';
const EAR_IN = 'M68,-146 C84,-188 104,-214 131,-232 C150,-190 158,-150 154,-96 Z';

function body(h, w) {
  const t = 110, b = t + h;
  return `M0,${t} C${w * .75},${t} ${w},${t + h * .5} ${w},${t + h * .7} C${w},${b} ${w * .55},${b + 14} 0,${b + 14} C${-w * .55},${b + 14} ${-w},${b} ${-w},${t + h * .7} C${-w},${t + h * .5} ${-w * .75},${t} 0,${t} Z`;
}
const limbPath = p => `M${p[0]} Q${p[1]} ${p[2]}`;

// Proyección de un rasgo sobre una cabeza esférica: giro 3D con dibujo 2D
function turn(x, yaw, depth = 1) {
  const R = 215, a = Math.asin(Math.max(-1, Math.min(1, x / R))) + yaw;
  return { x: R * Math.sin(a) * depth, s: Math.max(.35, Math.cos(a) / Math.cos(Math.asin(x / R))) };
}

function eye(side, o, id) {
  const e = o['eye' + side] || {}, s = side === 'L' ? -1 : 1;
  const type = e.type || 'normal', lid = e.lid ?? 0, tilt = -(e.tilt ?? 0) * s, low = e.low ?? 0;
  const [lx, ly] = o.look || [0, 0], pr = e.pupil ?? 1;
  if (type === 'squint') return `<path d="M${s * 34},-34 L${-s * 30},0 L${s * 34},34" fill="none" stroke="#9fe6ff" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (type === 'happy') return `<path d="M-36,18 Q0,-52 36,18" fill="none" stroke="#9fe6ff" stroke-width="19" stroke-linecap="round"/>`;
  return `<clipPath id="c${id}${side}"><ellipse rx="47" ry="57"/></clipPath>
  <ellipse rx="53" ry="63" fill="${OUT}"/><ellipse rx="47" ry="57" fill="#fff"/>
  <g clip-path="url(#c${id}${side})">
    <g transform="translate(${lx * 14 - s * 3},${ly * 16 + 2})">
      <ellipse rx="${38 * (pr < 1 ? .72 : 1)}" ry="${47 * (pr < 1 ? .72 : 1)}" fill="url(#iris${id})" stroke="#0b5f9c" stroke-width="6"/>
      <ellipse rx="${19 * pr}" ry="${25 * pr}" fill="#0c0920"/>
      <ellipse cx="-12" cy="-19" rx="${13 * Math.max(.6, pr)}" ry="${15 * Math.max(.6, pr)}" fill="#fff"/><circle cx="14" cy="20" r="7" fill="#fff" opacity=".85"/>
    </g>
    ${lid ? `<g transform="translate(0,${-57 + 114 * lid}) rotate(${tilt})"><rect x="-90" y="-160" width="180" height="160" fill="#30304a"/><path d="M-90,0 H90" stroke="${OUT}" stroke-width="9"/></g>` : ''}
    ${low ? `<g transform="translate(0,${57 - 114 * low})"><rect x="-90" y="0" width="180" height="160" fill="#26253a"/><path d="M-90,0 H90" stroke="${OUT}" stroke-width="8"/></g>` : ''}
  </g>`;
}

function mouth(type) {
  const st = `fill="none" stroke="${OUT}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"`;
  const open = (d, tongue, teeth = '') => { const id = 'm' + (++uid); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#6d0f33"/><g clip-path="url(#${id})">${tongue}${teeth}</g><path d="${d}" ${st}/>`; };
  const stem = `<path d="M0,62 V80" ${st}/>`;
  const fang = (x, y, h = 20) => `<path d="M${x - 9},${y} L${x},${y + h} L${x + 9},${y} Z" fill="#fff" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>`;
  if (typeof type === 'object') { // boca hablando: v = apertura 0..1, w = ancho
    const v = type.v, w = (30 + 16 * Math.sqrt(v)) * (type.w || 1), h = 12 + 62 * v;
    return open(`M${-w},82 Q0,${90 - 8 * v} ${w},82 Q${w + 3},${82 + h} 0,${84 + h} Q${-w - 3},${82 + h} ${-w},82 Z`, `<ellipse cx="0" cy="${88 + h}" rx="${w * .7}" ry="${8 + 18 * v}" fill="#ff6f91"/>`, v > .25 ? fang(-w * .62, 80, 9 + 12 * v) + fang(w * .62, 80, 9 + 12 * v) : '');
  }
  return {
    smirk: `${stem}${fang(46, 90, 19)}<path d="M-30,96 Q14,112 68,76 M60,66 Q74,68 77,82" ${st}/>`,
    smile: `${stem}<path d="M-50,82 Q-26,112 0,82 Q26,112 50,82" ${st}/>`,
    flat: `${stem}<path d="M-42,100 Q-20,92 0,100 T42,98" ${st}/>`,
    sad: `${stem}<path d="M-40,110 Q0,78 40,110" ${st}/>`,
    talk: open('M-46,82 Q0,92 46,82 Q48,142 0,144 Q-48,142 -46,82 Z', '<ellipse cx="0" cy="142" rx="30" ry="22" fill="#ff6f91"/>', fang(-30, 82, 17) + fang(30, 82, 17)),
    shout: open('M-62,84 Q0,66 62,84 Q80,166 0,168 Q-80,166 -62,84 Z', '<ellipse cx="0" cy="166" rx="42" ry="32" fill="#ff6f91"/>', fang(-40, 80, 26) + fang(40, 80, 26)),
    laugh: open('M-74,76 Q0,92 74,76 Q70,160 0,162 Q-70,160 -74,76 Z', '<ellipse cx="0" cy="160" rx="44" ry="30" fill="#ff6f91"/>', '<path d="M-74,72 Q0,92 74,72 V88 Q0,106 -74,88 Z" fill="#fff"/>'),
    o: open('M0,82 C24,82 26,128 0,128 C-26,128 -24,82 0,82 Z', '<ellipse cx="0" cy="128" rx="16" ry="12" fill="#ff6f91"/>'),
    tongue: `${stem}<path d="M4,92 H46 V120 Q46,142 25,142 Q4,142 4,120 Z" fill="#ff6f91" stroke="${OUT}" stroke-width="9" stroke-linejoin="round"/><path d="M25,100 V120" stroke="#c93b66" stroke-width="5" stroke-linecap="round"/><path d="M-50,82 Q-26,112 0,86 Q26,108 54,82" ${st}/>`
  }[type];
}

const earT = (o, s) => { // las orejas están detrás: se mueven al contrario
  const dir = Math.sin(o.yaw || 0), r = o['ear' + (s < 0 ? 'L' : 'R')] || 0;
  return `translate(${-dir * 26},${-(o.pitch || 0) * 17}) scale(${s * (1 - .2 * Math.max(0, dir * s))},1) rotate(${r},110,-110)`; };

function head(o, id) {
  const yaw = o.yaw || 0, py = (o.pitch || 0) * 34;
  const ear = s => {
    return `<g transform="${earT(o, s)}"><path d="${EAR}" fill="url(#wh${id})" stroke="${OUT}" stroke-width="15" stroke-linejoin="round"/><path d="${EAR_IN}" fill="#ffb3c4"/><path d="M128,-264 Q146,-270 155,-252 Q165,-229 172,-204 L150,-214 L140,-204 L124,-222 L108,-214 L98,-242 Q112,-255 128,-264 Z" fill="#2b2a40"/></g>`; };
  const L = turn(-82, yaw), R = turn(82, yaw), M = turn(0, yaw, 1.12);
  const patch = (s, t) => `<g transform="translate(${t.x},${-22 + py}) scale(${s * t.s},1)"><path d="M-54,46 C-74,8 -58,-58 -22,-86 C2,-106 34,-122 62,-116 C88,-92 94,-30 82,16 C74,58 44,84 8,82 C-20,82 -42,70 -54,46 Z" fill="url(#bk${id})"/></g>`;
  const eg = (side, t) => `<g transform="translate(${t.x},${-14 + py}) scale(${t.s},1)">${eye(side, o, id)}</g>`;
  const brow = (side, t) => { const s = side === 'L' ? -1 : 1, b = o['brow' + side] || [0, 0];
    if (Math.abs(t.x) > 186) return '';
    return `<g transform="translate(${t.x + s * 4},${-98 + py - b[0]}) scale(${t.s},1) rotate(${-b[1] * s})"><path d="M-32,4 Q0,-15 32,4" fill="none" stroke="${OUT}" stroke-width="35" stroke-linecap="round"/><path d="M-32,4 Q0,-15 32,4" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/></g>`; };
  const cheek = (s) => { const t = turn(s * 142, yaw); return `<ellipse cx="${t.x}" cy="${76 + py}" rx="${25 * t.s}" ry="15" fill="#ff8fab" opacity=".6"/>`; };
  return `<clipPath id="h${id}"><path d="${HEAD}"/></clipPath>${ear(-1)}${ear(1)}
  <path d="${HEAD}" fill="url(#wh${id})" stroke="${OUT}" stroke-width="16" stroke-linejoin="round"/>
  <g clip-path="url(#h${id})">
    <path d="M250,-200 V200 H-60 C90,180 175,90 172,-60 C170,-120 160,-150 130,-190 Z" fill="#b9c6e6" opacity=".45"/>
    ${patch(-1, L)}${patch(1, R)}
    <g transform="translate(${M.x},${-118 + py})"><path d="M-10,-60 L0,34 L10,-60 Z" fill="#2b2a40"/></g>
    ${cheek(-1)}${cheek(1)}
    ${eg('L', L)}${eg('R', R)}
  </g>
  ${brow('L', L)}${brow('R', R)}
  <g transform="translate(${M.x},${py * 1.15})">
    <ellipse cx="0" cy="78" rx="78" ry="52" fill="#fff"/>
    ${mouth(o.mouth || 'smirk')}
    <path d="M-34,36 Q0,16 34,36 Q38,50 20,60 Q0,74 -20,60 Q-38,50 -34,36 Z" fill="#1a1730" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="-10" cy="37" rx="12" ry="5.5" fill="#fff" opacity=".8"/>
    ${o.mask ? `<g stroke="${OUT}" stroke-linejoin="round" stroke-linecap="round"><path d="M-84,44 L-166,16 M84,44 L166,16 M-80,104 L-140,112 M80,104 L140,112" stroke-width="15"/><path d="M-84,44 L-166,16 M84,44 L166,16 M-80,104 L-140,112 M80,104 L140,112" stroke="#fff" stroke-width="5"/><path d="M-94,42 Q-40,28 0,8 Q40,28 94,42 Q106,96 84,138 Q40,170 0,170 Q-40,170 -84,138 Q-106,96 -94,42 Z" fill="#e9f7ff" stroke-width="11"/><path d="M-72,68 Q0,54 72,68 M-72,100 Q0,90 72,100 M-64,130 Q0,124 64,130" fill="none" stroke="#9fc6de" stroke-width="7"/></g>` : ''}
  </g>`;
}

const PROPS = {
  llave: `<g stroke="${OUT}" stroke-width="13" stroke-linejoin="round"><path d="M-17,70 V-88 C-58,-108 -60,-160 -26,-184 V-138 L0,-124 L26,-138 V-184 C60,-160 58,-108 17,-88 V70 Q0,90 -17,70 Z" fill="#c7d3ea"/></g><path d="M-6,56 V-86" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  taza: `<g stroke="${OUT}" stroke-width="12" stroke-linejoin="round"><path d="M50,-52 Q104,-54 100,-12 Q96,26 48,22" fill="none" stroke-width="34"/><path d="M50,-52 Q104,-54 100,-12 Q96,26 48,22" fill="none" stroke="#ffd84d" stroke-width="13"/><path d="M-56,-72 H56 V34 Q56,56 34,56 H-34 Q-56,56 -56,34 Z" fill="#ffd84d"/><ellipse cx="0" cy="-72" rx="56" ry="14" fill="#5b3420"/></g><text x="0" y="-14" text-anchor="middle" font-family="Lilita One" font-size="24" fill="${OUT}">ME VALE</text><text x="0" y="22" text-anchor="middle" font-family="Lilita One" font-size="25" fill="${OUT}">3 KILOS</text>`,
  taladro: `<g stroke="${OUT}" stroke-width="12" stroke-linejoin="round"><path d="M112,-74 H190 V-62 H112 Z" fill="#c7d3ea" stroke-width="9"/><path d="M72,-100 H118 V-36 H72 Z" fill="#3b3b52"/><path d="M-72,-112 H60 Q78,-112 78,-94 V-42 Q78,-26 60,-26 H28 L20,60 H-34 L-26,-26 H-72 Q-90,-26 -90,-46 V-94 Q-90,-112 -72,-112 Z" fill="#ffd84d"/><path d="M-52,56 H42 V96 H-52 Z" fill="#3b3b52"/></g><path d="M-66,-94 H40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`
};

function jack(o = {}) {
  const id = 'j' + (++uid), h = o.bodyH ?? 215, w = o.bodyW ?? 108, b = 110 + h;
  const arms = o.arms || { L: [[-78, 190], [-150, 240], [-122, 306]], R: [[78, 190], [150, 240], [122, 306]] };
  const legs = [[[-52, b - 30], [-58, b + 20], [-62, b + 44]], [[52, b - 30], [58, b + 20], [62, b + 44]]];
  const tw = o.tail || 0;
  const TAIL = `M60,${b - 20} C130,${b + 14} 176,${b + 6} 204,${b - 22} L222,${b - 14} L224,${b - 52} L246,${b - 56} L238,${b - 94} L256,${b - 108} L234,${b - 136} C224,${b - 188} 154,${b - 194} 132,${b - 150} L150,${b - 142} L134,${b - 122} C158,${b - 100} 140,${b - 74} 70,${b - 80} Z`;
  const P = p => p.map(q => q.join(','));
  const sil = [], limb = (p, W, paw, gu) => {
    const d = limbPath(P(p)), [x, y] = p[2];
    sil.push(`<path d="${d}" fill="none" stroke-width="${W + 58}"/><ellipse cx="${x}" cy="${y}" rx="${paw + 28}" ry="${paw + 26}"/>`);
    return `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="${W + 22}" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="${paw + 10}" ry="${paw + 7}" fill="${OUT}"/>
    <path d="${d}" fill="none" stroke="url(#bk${id})" stroke-width="${W}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#30304a" stroke-width="${W - 4}" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="${paw}" ry="${paw - 3}" fill="${gu ? '#ffd84d' : '#393955'}"/>`; };
  const toes = ([x, y], up) => `<path d="M${x - 11},${y + (up ? -26 : 12)} v14 M${x + 11},${y + (up ? -26 : 12)} v14" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>`;
  const foot = p => { const [x, y] = p[2], s = Math.sign(x); sil.push(`<ellipse cx="${x + s * 6}" cy="${y + 16}" rx="86" ry="60"/>`);
    return `<ellipse cx="${x + s * 6}" cy="${y + 16}" rx="57" ry="35" fill="#393955" stroke="${OUT}" stroke-width="13"/><path d="M${x + s * 6 - 14},${y + 22} v16 M${x + s * 6 + 14},${y + 22} v16" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>`; };
  const armSvg = k => limb(arms[k], 44, 32, o.guantes) + toes(arms[k][2], arms[k][2][1] < 150);
  const prop = o.prop || o.propSvg ? `<g transform="translate(${arms[o.propHand || 'R'][2]}) translate(${o.propOff || [0, 0]}) rotate(${o.propRot || 0}) scale(${o.propScale || 1})">${o.propSvg || PROPS[o.prop]}</g>` : '';
  const legSvg = legs.map(l => limb(l, 56, 30) + foot(l)).join('');
  const front = o.front || [];
  const back = ['L', 'R'].filter(k => !front.includes(k)).map(armSvg).join('');
  const fr = front.map(armSvg).join('');
  const B = body(h, w);
  const belt = o.belt ? `<g><path d="M${-w - 1},${b - 62} Q0,${b - 26} ${w + 1},${b - 62} V${b - 28} Q0,${b + 8} ${-w - 1},${b - 28} Z" fill="#c9803b" stroke="${OUT}" stroke-width="10" stroke-linejoin="round"/><rect x="-24" y="${b - 54}" width="48" height="44" rx="9" fill="#ffd84d" stroke="${OUT}" stroke-width="9"/></g>` : '';
  const headT = `rotate(${o.tiltHead || 0},0,120)`;
  const [sx, sy] = o.squash || [1, 1];
  return `<g transform="translate(${o.x || 0},${o.y || 0}) scale(${(o.flip ? -1 : 1) * (o.scale || 1) * sx},${(o.scale || 1) * sy}) rotate(${o.rot || 0})">
  <defs><linearGradient id="wh${id}" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f4f7ff"/><stop offset="1" stop-color="#d3dcf2"/></linearGradient>
  <linearGradient id="bk${id}" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#45456a"/><stop offset=".45" stop-color="#2b2a40"/><stop offset="1" stop-color="#1a1829"/></linearGradient>
  <linearGradient id="iris${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f9be8"/><stop offset=".55" stop-color="#5fd0ff"/><stop offset="1" stop-color="#c8f5ff"/></linearGradient></defs>
  <g stroke="${CREAM}" fill="${CREAM}" stroke-linejoin="round" stroke-linecap="round">
    <g transform="${headT}"><g stroke-width="54"><path d="${HEAD}"/><path d="${EAR}" transform="${earT(o, 1)}"/><path d="${EAR}" transform="${earT(o, -1)}"/></g></g>
    ${o.bust ? '' : `<path d="${B}" stroke-width="54"/><path d="${TAIL}" stroke-width="54" transform="rotate(${tw},80,${b - 40})"/><g>${sil.join('')}</g>`}
  </g>
  ${o.bust ? '' : `<g transform="rotate(${tw},80,${b - 40})"><path d="${TAIL}" fill="url(#bk${id})" stroke="${OUT}" stroke-width="14" stroke-linejoin="round"/><path d="M200,${b - 132} Q210,${b - 74} 164,${b - 32}" fill="none" stroke="#6a6a95" stroke-width="8" stroke-linecap="round"/></g>
  ${legSvg}<path d="${B}" fill="url(#bk${id})" stroke="${OUT}" stroke-width="15"/>
  <path d="M${-w + 22},${110 + h * .72} Q${-w + 20},${110 + h * .5} ${-w + 44},${110 + h * .34}" fill="none" stroke="#6a6a95" stroke-width="10" stroke-linecap="round"/>${belt}
  ${front.includes(o.propHand || 'R') ? '' : prop}${back}`}
  <g transform="${headT}">${o.collar === false || o.bust ? '' : `<path d="M-92,148 Q0,218 92,148 V178 Q0,250 -92,178 Z" fill="#33b8ff" stroke="${OUT}" stroke-width="11" stroke-linejoin="round"/>`}${head(o, id)}
  ${o.collar === false || o.bust ? '' : `<circle cx="0" cy="232" r="27" fill="#ffd84d" stroke="${OUT}" stroke-width="10"/><text x="0" y="245" text-anchor="middle" font-family="Lilita One" font-size="36" fill="${OUT}">J</text>`}</g>
  ${front.includes(o.propHand || 'R') ? prop : ''}${o.bust ? '' : fr}
  </g>`;
}

const CARAS = {
  burlon: { mouth: 'smirk', eyeL: { lid: .36, tilt: 0 }, eyeR: { lid: .16, tilt: 0 }, browL: [-8, -4], browR: [20, -10], look: [.5, 0] },
  tranquilo: { mouth: 'smile', eyeL: { lid: .3 }, eyeR: { lid: .3 }, browL: [0, 0], browR: [0, 0] },
  harto: { mouth: 'flat', eyeL: { lid: .52 }, eyeR: { lid: .52 }, browL: [-10, 0], browR: [-10, 0], look: [0, -.2], earL: 10, earR: 10 },
  regano: { mouth: 'shout', eyeL: { lid: .24, tilt: 20 }, eyeR: { lid: .24, tilt: 20 }, browL: [-12, 22], browR: [-12, 22], pitch: -.15 },
  risa: { mouth: 'laugh', eyeL: { type: 'squint' }, eyeR: { type: 'squint' }, browL: [16, -8], browR: [16, -8] },
  shock: { mouth: 'o', eyeL: { pupil: .5 }, eyeR: { pupil: .5 }, browL: [30, -8], browR: [30, -8] },
  explica: { mouth: 'talk', eyeL: {}, eyeR: {}, browL: [10, -4], browR: [18, -8] },
  juzga: { mouth: 'flat', eyeL: { lid: .34, low: .24 }, eyeR: { lid: .34, low: .24 }, browL: [-12, 14], browR: [16, -4], look: [-.9, 0] },
  orgullo: { mouth: 'tongue', eyeL: { type: 'happy' }, eyeR: { type: 'happy' }, browL: [12, -6], browR: [12, -6] }
};
module.exports = { jack, CARAS, OUT, CREAM };
