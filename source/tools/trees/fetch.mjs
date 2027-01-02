// Fetches plants from Free Tree (https://freetreegenerator.com) the way its guide for programs says: opens a plant, waits until it is grown and painted, and presses its own Download button. One after the other, never the site itself.
//   PORT=9554 node tools/trees/fetch.mjs <species>[:seed][:key=value&…] …      → assets-src/freetree/<species>_<seed>/ (five levels, unpacked)
// Free Tree Output License 1.0: what comes out is free in games, sold ones too; no credit needed.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { open } from '../play/cdp.mjs';
const OUT = 'assets-src/freetree', ms = t => new Promise(r => setTimeout(r, t)), jobs = process.argv.slice(2).map(a => { const [id, seed = '1', more = ''] = a.split(':'); return { id, seed, more, dir: path.join(OUT, id + '_' + seed) }; }).filter(j => !fs.existsSync(j.dir));
if (!jobs.length) { console.log('all there'); process.exit(0); }
const LOAD = path.resolve('.tmp/t/load' + (process.env.PORT ?? 0)); fs.rmSync(LOAD, { recursive: true, force: true }); fs.mkdirSync(LOAD, { recursive: true });
const B = await open('about:blank', { w: 1280, h: 800 }); await B.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: LOAD });
const until = async (q, s, what) => { for (const t = Date.now(); Date.now() - t < s * 1000; await ms(250)) { const v = await B.js(q, false).catch(() => 0); if (v) return v; } throw new Error('waited in vain for ' + what); };
for (const j of jobs) { const t0 = Date.now(); try {
  await B.send('Page.navigate', { url: `https://freetreemodels.com/?species=${j.id}&seed=${j.seed}${j.more ? '&' + j.more : ''}` }); await ms(600);
  await until(`window.floraState==='ready'||window.floraState==='failed'`, 60, 'the plant'); await until(`window.floraTextures==='ready'||window.floraTextures==='failed'`, 60, 'its pictures');
  if (process.env.LOOK) { console.log(await B.js(process.env.LOOK, false)); continue; }
  await until(`(()=>{const b=document.querySelector('#download');return b&&!b.disabled})()`, 30, 'the button'); await B.js(`document.querySelector('#download-more').click()`, false); await ms(400);
  await B.js(`(()=>{const b=[...document.querySelectorAll('button,[role=menuitem],a')].find(e=>/all 5 lods/i.test(e.textContent)&&e.offsetParent);if(!b)throw new Error('no such entry');b.click()})()`, false);
  let f; for (const t = Date.now(); Date.now() - t < 90000 && !f; await ms(300)) f = fs.readdirSync(LOAD).find(n => !/crdownload|tmp$/i.test(n)); if (!f) throw new Error('nothing came'); await ms(300);
  const from = path.join(LOAD, f), kb = fs.statSync(from).size >> 10; fs.mkdirSync(j.dir, { recursive: true }); if (/\.zip$/i.test(f)) execFileSync('C:/Windows/System32/tar.exe', ['-xf', from, '-C', j.dir]); else fs.copyFileSync(from, path.join(j.dir, f)); fs.unlinkSync(from);
  console.log(j.id, j.seed, kb + ' KB', ((Date.now() - t0) / 1000).toFixed(0) + ' s', fs.readdirSync(j.dir, { recursive: true }).join(' ').slice(0, 400)); } catch (e) { console.log(j.id, j.seed, 'FAILED', e.message); } }
await B.close(); process.exit(0);
