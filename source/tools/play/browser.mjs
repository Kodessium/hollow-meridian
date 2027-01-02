// A hidden browser of our own that plays the game for a script: Microsoft Edge or Chrome, driven over its debugging port. BROWSER=<path of the program>
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const EXE = process.env.BROWSER ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORT = 9333;
export async function open(url, { w = 1600, h = 900 } = {}) {
  if (!process.env.ATTACH) for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json`); await new Promise(r => setTimeout(r, 250)); } catch { break; } } /* the last one is still closing */
  const p = process.env.ATTACH ? null : spawn(EXE, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'play-')), '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-webgpu', `--window-size=${w},${h}`, ...(process.env.EDGE_FLAGS ?? '').split(' ').filter(Boolean), 'about:blank'], { stdio: 'ignore' });
  let T; for (let i = 0; i < 60 && !T; i++) { await new Promise(r => setTimeout(r, 250)); try { T = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  const ws = new WebSocket(T.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const wait = new Map(), on = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w?.no(new Error(m.error.message)) : w?.ok(m.result); } else on.get(m.method)?.(m.params); };
  const send = (method, params = {}) => new Promise((ok, no) => { const i = ++id; wait.set(i, { ok, no }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression, awaitPromise = true) => { const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); if (p) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); if (process.env.PRE) await send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(process.env.PRE, 'utf8') }); await send('Page.navigate', { url }); }
  const shot = async f => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); };
  const close = async () => { if (!p) return ws.close(); try { await Promise.race([send('Browser.close'), new Promise(r => setTimeout(r, 1500))]); } catch {} try { p.kill(); } catch {} };
  return { send, js, on, shot, close, p };
}
