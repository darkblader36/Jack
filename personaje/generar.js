const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { jack, CARAS, OUT, CREAM } = require('./jack');
const f = (p, w, n) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource', p)).toString('base64')})}`;
const FONTS = f('lilita-one/files/lilita-one-latin-400-normal.woff2', 400, 'Lilita One') + f('fredoka/files/fredoka-latin-600-normal.woff2', 600, 'Fredoka');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const DEFS = `<defs><linearGradient id="crema" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#fff"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient>
<linearGradient id="cel" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#d4f4ff"/><stop offset="1" stop-color="#4fc3ff"/></linearGradient>
<linearGradient id="ama" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#fff2a0"/><stop offset="1" stop-color="#ffc928"/></linearGradient>
<linearGradient id="coral" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#ffc2b5"/><stop offset="1" stop-color="#ff5964"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="70"/></filter><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter></defs>`;
const T = (s, x, y, size, fill = 'crema', extra = '') => `<g font-family="Lilita One" font-size="${size}" text-anchor="middle" ${extra}><text x="${x}" y="${y + size * .09}" fill="#0a0720" stroke="#0a0720" stroke-width="${size * .26}" stroke-linejoin="round" opacity=".55">${s}</text><text x="${x}" y="${y}" fill="url(#${fill})" stroke="#1b1442" stroke-width="${size * .24}" stroke-linejoin="round" paint-order="stroke">${s}</text></g>`;
const L = (s, x, y, size = 40, fill = '#fff', a = 'middle') => `<text x="${x}" y="${y}" font-family="Fredoka" font-weight="600" font-size="${size}" text-anchor="${a}" fill="${fill}">${s}</text>`;
const star = (x, y, r, c = '#fff', o = 1) => `<path transform="translate(${x},${y})" d="M0,${-r} Q${r * .12},${-r * .12} ${r},0 Q${r * .12},${r * .12} 0,${r} Q${-r * .12},${r * .12} ${-r},0 Q${-r * .12},${-r * .12} 0,${-r}Z" fill="${c}" opacity="${o}"/>`;
function fondo(W, H, a = '#0a1c3f', b = '#1b1147', n1 = '#1f7fc9', n2 = '#6b3fc4') {
  let s = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/><g filter="url(#blur)" opacity=".5"><ellipse cx="${W * .15}" cy="${H * .7}" rx="${W * .3}" ry="${H * .14}" fill="${n1}"/><ellipse cx="${W * .85}" cy="${H * .35}" rx="${W * .26}" ry="${H * .15}" fill="${n2}"/></g>`;
  for (let i = 0; i < 90; i++) s += `<circle cx="${rnd() * W}" cy="${rnd() * H}" r="${1 + rnd() * 3}" fill="#fff" opacity="${.3 + rnd() * .6}"/>`;
  for (let i = 0; i < 12; i++) s += star(rnd() * W, rnd() * H, 8 + rnd() * 16, ['#fff', '#bfe9ff', '#ffe9a8'][i % 3], .85);
  return s;
}
const sombra = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .16}" fill="#050318" opacity=".45"/>`;
const chip = (s, x, y, w, c = '#e8315b', sz = 38) => `<g><rect x="${x - w / 2}" y="${y - 38}" width="${w}" height="72" rx="22" fill="#fff" stroke="${c}" stroke-width="8"/><text x="${x}" y="${y + 12}" font-family="Lilita One" font-size="${sz}" text-anchor="middle" fill="${c}">${s}</text></g>`;

const S = {};
const poseA = { ...CARAS.tranquilo, arms: { L: [[-78, 190], [-150, 240], [-118, 300]], R: [[78, 190], [230, 230], [292, 104]] }, tail: -4 };
const poseB = { ...CARAS.burlon, belt: true, prop: 'llave', propRot: 14, arms: { L: [[-78, 190], [-176, 236], [-92, 286]], R: [[78, 190], [190, 230], [262, 150]] }, front: ['L'], tiltHead: 3 };
const poseC = { ...CARAS.harto, bodyH: 300, bodyW: 100, prop: 'taza', front: ['R'], propOff: [-100, 12], arms: { L: [[-74, 200], [-190, 300], [-96, 372]], R: [[74, 200], [215, 290], [112, 352]] }, tiltHead: -3 };
S['01_opciones'] = [1920, 1080, () => fondo(1920, 1080) + T('ELIGE A JACK', 960, 118, 92) +
  [[poseA, 340, 'A · CLÁSICO', 'cel', .92, 440], [poseB, 960, 'B · MANITAS', 'ama', .92, 440], [poseC, 1580, 'C · HARTO DE LA VIDA', 'coral', .84, 415]].map(([p, x, n, c, s, y]) => sombra(x, 838, 190) + jack({ ...p, x, y, scale: s }) + T(n, x, 1000, 54, c)).join('')];
S['02_jack_vertical'] = [1080, 1920, () => fondo(1080, 1920) + `<circle cx="540" cy="1100" r="440" fill="#2f9be8" opacity=".35" filter="url(#glow)"/>` + sombra(520, 1602, 300) + jack({ ...poseB, x: 520, y: 980, scale: 1.45 }) + T('SOY JACK', 540, 250, 150) + T('Y TÚ, UN PELIGRO', 540, 372, 92, 'cel') + T('CON HERRAMIENTAS', 540, 470, 92, 'cel')];
S['03_expresiones'] = [1500, 1650, () => fondo(1500, 1650) + T('LAS CARAS DE JACK', 750, 118, 92) +
  [['burlon', 'Burlón'], ['tranquilo', 'Tranquilo'], ['explica', 'Explicando'], ['harto', 'Harto de ti'], ['regano', 'Regañando'], ['risa', 'Se ríe de ti'], ['shock', '¿Qué hiciste?'], ['juzga', 'Juzgándote'], ['orgullo', 'Orgulloso (raro)']].map(([k, n], i) => { const x = 260 + (i % 3) * 490, y = 410 + (i / 3 | 0) * 490; return jack({ ...CARAS[k], x, y, scale: .78, bust: true }) + L(n, x, y + 216, 44); }).join('')];
S['04_giro_3d'] = [1920, 900, () => fondo(1920, 900) + T('GIRO TIPO 3D', 960, 118, 92) +
  [-.48, -.25, 0, .25, .48].map((yaw, i) => { const x = 230 + i * 365; return sombra(x, 700, 130) + jack({ ...CARAS.explica, mouth: i % 2 ? 'talk' : 'smile', yaw, x, y: 420, scale: .66, tail: yaw * 10 }); }).join('') + L('Cara, orejas y hocico se mueven a distinta profundidad', 960, 850, 38, '#cfeaff')];
S['05_escena_tutorial'] = [1080, 1920, () => {
  let t = `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d8f9c"/><stop offset="1" stop-color="#0f5870"/></linearGradient><linearGradient id="agua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fdcff"/><stop offset="1" stop-color="#2a8df0"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#w)"/>`;
  for (let y = 0; y < 1560; y += 130) for (let x = -70 + (y / 130 % 2) * 90; x < 1080; x += 180) t += `<rect x="${x + 5}" y="${y + 5}" width="170" height="120" rx="14" fill="#fff" opacity="${.05 + rnd() * .05}"/>`;
  t += `<rect y="1560" width="1080" height="360" fill="#c98a4f"/><path d="M0,1560 H1080" stroke="${OUT}" stroke-width="14"/>` + [1650, 1760].map(y => `<path d="M0,${y} H1080" stroke="#8f5a2c" stroke-width="7"/>`).join('');
  const pipe = 'M690,800 V1170 Q690,1310 805,1310 Q920,1310 920,1170 V1130 Q920,1040 1010,1040 H1120', st = `fill="none" stroke-linecap="butt" stroke-linejoin="round"`;
  t += `<path d="${pipe}" ${st} stroke="${CREAM}" stroke-width="196"/><path d="${pipe}" ${st} stroke="${OUT}" stroke-width="170"/><path d="${pipe}" ${st} stroke="#dfe7f5" stroke-width="146"/><path d="${pipe}" ${st} stroke="${OUT}" stroke-width="112"/><path d="${pipe}" ${st} stroke="#173a5e" stroke-width="98"/>
  <path d="M690,850 V1170 Q690,1310 805,1310" ${st} stroke="url(#agua)" stroke-width="98"/><path d="M660,880 V1120" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".6"/>`;
  t += [900, 960, 1040].map((y, i) => `<circle cx="${700 + i * 12 - 14}" cy="${y}" r="${9 + i * 3}" fill="#fff" opacity=".6"/>`).join('');
  // lavabo
  t += `<g stroke-linejoin="round"><path d="M430,640 H960 C956,770 850,836 695,836 C540,836 434,770 430,640 Z" fill="${CREAM}" stroke="${CREAM}" stroke-width="44"/><path d="M430,640 H960 C956,770 850,836 695,836 C540,836 434,770 430,640 Z" fill="#fff" stroke="${OUT}" stroke-width="15"/><path d="M940,660 C930,770 840,822 700,826 C840,800 880,740 890,660 Z" fill="#c4d2ec"/><rect x="396" y="604" width="598" height="56" rx="28" fill="#fff" stroke="${OUT}" stroke-width="15"/></g>`;
  // cara del lavabo
  t += `<g><ellipse cx="620" cy="726" rx="24" ry="32" fill="${OUT}"/><ellipse cx="770" cy="726" rx="24" ry="32" fill="${OUT}"/><circle cx="613" cy="714" r="10" fill="#fff"/><circle cx="763" cy="714" r="10" fill="#fff"/><path d="M668,776 Q695,750 722,776" fill="none" stroke="${OUT}" stroke-width="10" stroke-linecap="round"/><ellipse cx="575" cy="762" rx="24" ry="13" fill="#ff8fab" opacity=".7"/><ellipse cx="815" cy="762" rx="24" ry="13" fill="#ff8fab" opacity=".7"/><path d="M795,752 q20,28 0,36 q-20,-8 0,-36" fill="#5fd0ff" stroke="${OUT}" stroke-width="6"/></g>`;
  // tapón de pelo
  let hair = ''; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 74 + rnd() * 26; hair += `<path d="M${Math.cos(a) * 50},${Math.sin(a) * 50} Q${Math.cos(a + .3) * r},${Math.sin(a + .3) * r} ${Math.cos(a + .1) * (r + 14)},${Math.sin(a + .1) * (r + 14)}"/>`; }
  t += `<g transform="translate(805,1310)"><g fill="none" stroke="${CREAM}" stroke-width="34" stroke-linecap="round">${hair}</g><g fill="none" stroke="${OUT}" stroke-width="16" stroke-linecap="round">${hair}</g><circle r="74" fill="#6b4630" stroke="${OUT}" stroke-width="12"/><g fill="none" stroke="#6b4630" stroke-width="6" stroke-linecap="round">${hair}</g><path d="M-48,-26 L-12,-8 V12 H-40 Z M48,-26 L12,-8 V12 H40 Z" fill="#fff" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/><circle cx="-24" cy="2" r="8" fill="${OUT}"/><circle cx="24" cy="2" r="8" fill="${OUT}"/><path d="M-26,36 Q0,22 26,36 Q0,60 -26,36Z" fill="#6d0f33" stroke="${OUT}" stroke-width="7"/></g>`;
  t += `<path d="M805,1440 V1400" stroke="#e8315b" stroke-width="8" stroke-dasharray="14 10"/>` + chip('PELO + JABÓN', 800, 1480, 300);
  t += sombra(290, 1700, 230) + jack({ ...CARAS.juzga, mouth: 'talk', look: [.9, .1], yaw: .35, x: 290, y: 1245, scale: 1.05, belt: true, front: ['L'], arms: { L: [[-78, 190], [-180, 240], [-94, 288]], R: [[78, 190], [190, 250], [276, 150]] } });
  t += `<rect x="410" y="140" width="260" height="92" rx="46" fill="#33b8ff" stroke="#1b1442" stroke-width="12"/><text x="540" y="207" text-anchor="middle" font-family="Lilita One" font-size="60" fill="#fff">PASO 1</text>` + T('ESO QUE VES', 540, 372, 122) + T('ERES TÚ', 540, 500, 130, 'ama');
  return t; }];
S['06_escena_insulto'] = [1080, 1920, () => {
  let r = ''; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = a + .175; r += `<path d="M540,1060 L${540 + 1700 * Math.cos(a)},${1060 + 1700 * Math.sin(a)} L${540 + 1700 * Math.cos(b)},${1060 + 1700 * Math.sin(b)} Z" fill="#ff7a5c" opacity=".32"/>`; }
  return fondo(1080, 1920, '#4a0f3a', '#8f1d3f', '#ff7a3c', '#ff3c78') + r + `<circle cx="540" cy="1050" r="400" fill="#ffb03c" opacity=".5" filter="url(#glow)"/>` +
    jack({ ...CARAS.regano, x: 540, y: 1090, scale: 1.85, tiltHead: -5, bodyH: 260, front: ['R'], arms: { L: [[-78, 200], [-170, 280], [-110, 330]], R: [[78, 200], [230, 300], [190, 210]] } }) +
    T('NO TE PASES DE', 540, 270, 112) + T('TURBOESTÚPIDO', 540, 430, 126, 'coral', 'transform="rotate(-3 540 432)"'); }];

(async () => {
  const only = process.argv[2], br = await chromium.launch();
  await Promise.all(Object.entries(S).filter(([k]) => !only || k.includes(only)).map(([k, [W, H, fn]]) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${fn()}</svg>`;
    return (async () => { const p = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
      await p.setContent(`<style>${FONTS}body{margin:0}svg{display:block}</style>${svg}`); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(__dirname, 'imagenes', k + '.png') }); await p.close(); })(); }));
  await br.close();
})();
