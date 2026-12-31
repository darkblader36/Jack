// Foto de perfil y portada de YouTube.  node canal/generar.js  (antes: npm i en personaje/)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const font = (p, w, n) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, '../personaje/node_modules/@fontsource', p)).toString('base64')})}`;
const escena = `
const rayos = (cx, cy, c, o, n = 14, r = 2400) => Array.from({ length: n }, (_, i) => { const g = i / n * 6.283 + .1, h = g + 3.1416 / n; return '<path d="M' + cx + ',' + cy + ' L' + (cx + r * Math.cos(g)) + ',' + (cy + r * Math.sin(g)) + ' L' + (cx + r * Math.cos(h)) + ',' + (cy + r * Math.sin(h)) + ' Z" fill="' + c + '" opacity="' + o + '"/>'; }).join('');
const pegatina = (n, x, y, k, r) => at(x, y, '<g style="filter:drop-shadow(0 10px 0 rgba(10,7,32,.35))">' + (n === 'pelo' ? clog('malo', 0) : herr(n)) + '</g>', k, r);
window.perfil = () => { uid = 0; return DEFS + '<radialGradient id="pf" cx=".5" cy=".45"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff9d1e"/></radialGradient><rect width="800" height="800" fill="url(#pf)"/>' + rayos(400, 400, '#fff', .28, 14, 900)
  + jack({ ...CARAS.burlon, belt: true, x: 392, y: 408, scale: 1.24, tiltHead: 4, prop: 'llave', propRot: 16, propScale: 1.15, arms: { L: [[-78, 190], [-176, 236], [-92, 286]], R: [[78, 190], [170, 262], [196, 176]] }, front: ['R'] }); };
window.portada = guia => { uid = 0; let s = DEFS + '<g transform="translate(300,0)">' + fondoBano().replace(/<g transform="translate\\(690,190\\)">[\\s\\S]*$/, '') + '</g>' + rayos(760, 720, '#fff', .07, 16)
  + '<rect y="1090" width="2560" height="350" fill="#c98a4f"/><path d="M0,1090 H2560" stroke="' + OUT + '" stroke-width="15"/><path d="M0,1180 H2560 M0,1300 H2560" stroke="#8f5a2c" stroke-width="7"/>';
  for (const p of [['cubeta', 300, 720, 1.25, -8], ['destapa', 105, 730, 1.25, -16], ['guia', 2210, 725, 1.35, 6], ['pinzas', 2435, 720, 1.35, 24],
    ['guantes', 250, 290, 1.35, -10], ['cepillo', 720, 210, 1.3, 0], ['trapo', 1180, 270, 1.3, 8], ['gancho', 1620, 230, 1.25, 14], ['cepdent', 2010, 250, 1.3, 10], ['rejilla', 2370, 300, 1.35, -8]]) s += pegatina(...p);
  s += [[1130, 1262, 120], [1900, 1262, 180], [330, 1262, 110]].map(([x, y, r]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="20" fill="#050318" opacity=".35"/>').join('') + pegatina('pelo', 1130, 1150, 1.1, 0) + pegatina('coco', 1900, 1165, 1.75, 0) + pegatina('pelo', 330, 1160, 1, 0);
  s += '<ellipse cx="760" cy="1112" rx="190" ry="24" fill="#050318" opacity=".4"/>' + jack({ ...CARAS.burlon, belt: true, x: 760, y: 758, scale: .82, tiltHead: 3, yaw: .14, prop: 'llave', propRot: 14, arms: { L: [[-78, 190], [-176, 236], [-92, 286]], R: [[78, 190], [190, 230], [262, 150]] }, front: ['L'] });
  s += T('JACK', 1530, 745, 260, 'ama', 24) + T('Y TÚ, UN PELIGRO CON HERRAMIENTAS', 1530, 872, 54, 'crema');
  if (guia) s += '<g fill="none" stroke="#ff00c8" stroke-width="6"><rect x="507" y="508.5" width="1546" height="423"/><rect y="508.5" width="2560" height="423"/></g>';
  return s; };`;
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 2560, height: 1440 } });
  p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.setContent(`<style>${font('lilita-one/files/lilita-one-latin-400-normal.woff2', 400, 'Lilita One')}${font('fredoka/files/fredoka-latin-600-normal.woff2', 600, 'Fredoka')}body{margin:0}svg{display:block}</style><div id="d"></div><span style="font-family:'Lilita One'">.</span>`);
  await p.addScriptTag({ content: `const module={};${R('personaje/jack.js')};const WORDS=[],ENV=[];${R('videos/01-lavabo/base.js')};${escena}` });
  await p.evaluate(() => document.fonts.ready);
  const foto = async (f, w, h, k, call, o) => { await p.evaluate(([w, h, k, c]) => { document.getElementById('d').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * k}" height="${h * k}" viewBox="0 0 ${w} ${h}">${eval(c)}</svg>`; }, [w, h, k, call]); await p.screenshot({ path: f, clip: { x: 0, y: 0, width: w * k, height: h * k }, ...o }); };
  const D = n => path.join(__dirname, n);
  await foto(D('jack_perfil_youtube.png'), 800, 800, 1, 'perfil()');
  await foto(D('jack_portada_youtube.png'), 2560, 1440, 1, 'portada()');
  if (process.env.GUIA) await foto(process.env.GUIA, 2560, 1440, 1, 'portada(1)');
  await br.close();
})();
