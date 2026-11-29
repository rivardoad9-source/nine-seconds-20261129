// Frame capture for film/timeline.html through the Chrome DevTools Protocol (Node 22+, no packages).
// Starts its own headless Edge with a throwaway profile, loads the timeline once, then for every frame
// calls window.render(t) and saves a PNG screenshot of the 1080x1920 viewport.
//   node film/capture.mjs <outDir> <fps> <seconds> [onlyTimes,comma,separated]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const [outDir, fpsArg = '30', secArg = '28', only] = process.argv.slice(2);
const fps = Number(fpsArg), seconds = Number(secArg);
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const page = pathToFileURL(join(import.meta.dirname, 'timeline.html')).href + '?t=0';
mkdirSync(outDir, { recursive: true });

const port = 9300 + Math.floor(Math.random() * 400);
const profile = mkdtempSync(join(tmpdir(), 'nine-edge-'));
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
  '--force-device-scale-factor=1', '--window-size=1080,1920', '--allow-file-access-from-files',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 60; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {}
  await sleep(250);
}
const target = targets.find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let seq = 0; const waiting = new Map();
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
});
const send = (method, params = {}) => new Promise(res => { const id = ++seq; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });

await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url: page });
await sleep(1500);
await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true });

const times = only ? only.split(',').map(Number) : Array.from({ length: Math.round(fps * seconds) }, (_, i) => i / fps);
for (let i = 0; i < times.length; i++) {
  await send('Runtime.evaluate', { expression: `render(${times[i]})` });
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 } });
  const name = only ? `p${times[i]}.png` : `f${String(i).padStart(5, '0')}.png`;
  writeFileSync(join(outDir, name), Buffer.from(shot.result.data, 'base64'));
  if (i % 60 === 0) console.log(`frame ${i}/${times.length}`);
}
console.log('done', times.length);
ws.close(); edge.kill();
process.exit(0);
