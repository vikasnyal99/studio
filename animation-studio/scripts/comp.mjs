// Render any composition quickly, without copying public/ (it is symlinked into the bundle).
//
//   node scripts/comp.mjs <CompositionId> [--sheet 1,3.5,8] [--props file.json] [--out out/x.mp4] [--gl swangle] [--scale 0.5] [--from s --to s]
//
// --sheet t,t,..  : stills at those seconds -> one contact sheet out/sheets/<id>.jpg (look before a full render)
// --gl swangle    : needed for three.js (3D) compositions on this laptop (angle / angle-egl fail headless here)
// Default output: out/<id>.mp4 (h264, with the composition's audio).
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {logTime} from './timelog.mjs';

const T0 = Date.now();

const args = process.argv.slice(2);
const opt = (name, dflt = null) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
const id = args[0];
if (!id || id.startsWith('--')) { console.error('Usage: node scripts/comp.mjs <CompositionId> [--sheet 1,3.5,8] [--props file.json] [--out file.mp4] [--gl swangle] [--scale 0.5] [--from s --to s]'); process.exit(1); }
const inputProps = opt('props') ? JSON.parse(fs.readFileSync(opt('props'), 'utf8')) : {};
const gl = opt('gl');
const chromiumOptions = gl ? {gl} : {};
const sheet = opt('sheet');

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), symlinkPublicDir: true});
process.on('exit', () => { try { fs.rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
const composition = await selectComposition({serveUrl, id, inputProps, chromiumOptions});
const fps = composition.fps;

if (sheet) {
  const times = sheet.split(',').map(Number);
  const dir = path.join('out', 'sheets');
  fs.mkdirSync(dir, {recursive: true});
  const files = [];
  const scale = Number(opt('scale', composition.width > composition.height ? 0.4 : 0.3));
  for (const t of times) {
    const out = path.join(dir, `_${id}_${files.length}.png`);
    await renderStill({composition, serveUrl, output: out, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(t * fps)), scale, chromiumOptions});
    files.push(out);
  }
  const W = Math.round(composition.width * scale), H = Math.round(composition.height * scale);
  const cols = Math.min(files.length, composition.width > composition.height ? 3 : 5);
  const cells = files.map((_, i) => `[${i}:v]drawtext=text='${times[i]}s':x=8:y=8:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.7[c${i}]`);
  const layout = files.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join('|');
  const out = path.join(dir, `${id}.jpg`);
  const filter = files.length === 1 ? `${cells[0].replace('[c0]', '[o]')}` : `${cells.join(';')};${files.map((_, i) => `[c${i}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=black[o]`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((p) => ['-i', p]), '-filter_complex', filter, '-map', '[o]', '-frames:v', '1', '-q:v', '3', out]);
  files.forEach((f) => fs.unlinkSync(f));
  console.log(`sheet ${out}`);
  logTime({what: 'sheet', id, sec: (Date.now() - T0) / 1000, note: `${times.length} stills`});
  process.exit(0);
}

const out = opt('out', path.join('out', `${id}.mp4`));
fs.mkdirSync(path.dirname(out), {recursive: true});
const from = opt('from'), to = opt('to');
const frameRange = from || to ? [Math.round(Number(from ?? 0) * fps), Math.min(composition.durationInFrames - 1, Math.round(Number(to ?? composition.durationInFrames / fps) * fps) - 1)] : null;
let last = 0;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation: out, inputProps, pixelFormat: 'yuv420p', crf: 18, concurrency: Number(opt('concurrency', 3)), chromiumOptions, frameRange,
  onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p > last) { last = p; console.log(`  ${p * 10}%`); } },
});
console.log(`rendered ${out}`);
logTime({what: 'render', id, videoSec: frameRange ? (frameRange[1] - frameRange[0] + 1) / fps : composition.durationInFrames / fps, sec: (Date.now() - T0) / 1000, note: gl ? `3D ${gl}` : ''});
process.exit(0);
