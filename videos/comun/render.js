// node videos/comun/render.js videos/02-bano still 1 5 10 ...   |   ... video
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const DIR = path.resolve(process.argv[2]), R = f => fs.readFileSync(path.join(DIR, f), 'utf8'), P = '../../personaje/';
const font = (p, w, n) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(DIR, P, 'node_modules/@fontsource', p)).toString('base64')})}`;
const D = JSON.parse(R('audio/palabras.json')), ENV = JSON.parse(R('audio/env.json'));
const code = `const module={};${R(P + 'jack.js')};const WORDS=${JSON.stringify(D.words)},ENV=${JSON.stringify(ENV)};const FIN=${D.dur};${R('../comun/motor.js')};${R('escena.js')};window.F=t=>{document.getElementById('s').innerHTML=draw(t)}`;
const html = `<style>${font('lilita-one/files/lilita-one-latin-400-normal.woff2', 400, 'Lilita One')}${font('fredoka/files/fredoka-latin-600-normal.woff2', 600, 'Fredoka')}body{margin:0;background:#000}svg{display:block}</style><svg id="s" xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"></svg><span style="font-family:'Lilita One'">.</span><span style="font-family:Fredoka;font-weight:600">.</span>`;
const page = async br => { const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('ERR', e.message); process.exitCode = 1; }); await p.setContent(html); await p.addScriptTag({ content: code }); await p.evaluate(() => document.fonts.ready); return p; };
const clip = { x: 0, y: 0, width: 1080, height: 1920 };
(async () => {
  const [mode, ...a] = process.argv.slice(3), out = process.env.OUT || path.join(DIR, 'out'); fs.mkdirSync(out, { recursive: true });
  if (mode === 'still') { const br = await chromium.launch(), p = await page(br); for (const t of a) { await p.evaluate(t => F(t), +t); await p.screenshot({ path: `${out}/f_${(+t).toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 85, clip }); } await br.close(); return; }
  const N = Math.round(D.dur * 30), K = 4; let done = 0; const t0 = Date.now();
  await Promise.all([...Array(K).keys()].map(async k => { const br = await chromium.launch(), p = await page(br), i0 = Math.floor(N * k / K), i1 = Math.floor(N * (k + 1) / K);
    const ff = spawn('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-pix_fmt', 'yuv420p', '-threads', '1', `${out}/p${k}.mp4`].filter(x => x !== '-nostdin'), { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = i0; i < i1; i++) { await p.evaluate(t => F(t), i / 30); const b = await p.screenshot({ type: 'jpeg', quality: 94, clip }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (++done % 300 === 0) console.log(done + '/' + N, ((Date.now() - t0) / 1000 | 0) + 's'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close(); }));
  fs.writeFileSync(`${out}/lista.txt`, [...Array(K).keys()].map(k => `file 'p${k}.mp4'`).join('\n')); console.log('listo', N);
})();
