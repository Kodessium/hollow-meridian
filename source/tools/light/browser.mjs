// drives a hidden Edge of our own, for tools that need the running game
import { spawn } from 'child_process'; import path from 'path'; import { pathToFileURL } from 'url';
const EXE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', PORT = 9333;
export async function open(url, { w = 1600, h = 900 } = {}) {
  const p = spawn(EXE, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + path.resolve('.tmp/edge'), '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--enable-unsafe-webgpu', `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
  let T; for (let i = 0; i < 60 && !T; i++) { await new Promise(r => setTimeout(r, 250)); try { T = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page'); } catch {} }
  const ws = new WebSocket(T.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const wait = new Map(), on = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w?.no(new Error(m.error.message)) : w?.ok(m.result); } else on.get(m.method)?.(m.params); };
  const send = (method, params = {}) => new Promise((ok, no) => { const i = ++id; wait.set(i, { ok, no }); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression, awaitPromise = true) => { const r = await send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable'); await send('Runtime.enable'); await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url });
  const shot = async f => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); (await import('fs')).writeFileSync(f, Buffer.from(r.data, 'base64')); };
  const close = async () => { try { await Promise.race([send('Browser.close'), new Promise(r => setTimeout(r, 1500))]); } catch {} try { p.kill(); } catch {} };
  return { send, js, on, shot, close, p };
}
