// Render 3D war-map shots with the War3D composition (src/war3d/War3D.tsx): real terrain as a table-top model,
// marching armies, ground arrows, place pins, flying camera.
//
//   node scripts/war3d.mjs <spec.json> [more.json ...] [--still] [--deliver <video>] [--gl swangle]
//
// Terrain first: ~/tools/mocap-venv/bin/python scripts/terrain.py <name> --center <lat>,<lon> --km <width> [--place "..."] [--rivers]
// spec.json: types in War3D.tsx (x/y are % of the map, like the 2D war map). Example: jobs/_samples/war3d_haldighati.json
// Output: out/war3d/<spec name>.mp4 (silent, 1920x1080 30fps).
// --still: 6 frames per spec -> out/war3d/<spec name>_stills.jpg (look before rendering; a 24 s shot renders in ~10-15 min).
// --deliver <video>: also copy each mp4 to video-studio/videos/<video>/assets/<spec name>.mp4.
import fs from 'fs';
import path from 'path';
import {execFileSync} from 'child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {logTime} from './timelog.mjs';

const VIDEO_STUDIO = process.env.VIDEO_STUDIO || path.resolve('..', 'video-studio');
const args = process.argv.slice(2);
const still = args.includes('--still');
const val = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const video = val('--deliver');
const gl = val('--gl') || 'swangle'; // software GL: the only one that works headless on this laptop
const skip = new Set([val('--deliver'), val('--gl')].filter(Boolean));
const specPaths = args.filter((a) => !a.startsWith('--') && !skip.has(a));
if (!specPaths.length) { console.error('Usage: node scripts/war3d.mjs <spec.json> [more.json ...] [--still] [--deliver <video>] [--gl swangle]'); process.exit(1); }
const specs = specPaths.map((p) => ({name: path.basename(p, '.json'), spec: JSON.parse(fs.readFileSync(p, 'utf8'))}));
for (const {spec} of specs) for (const ext of ['.json', '_h.png', '_c.jpg']) {
  const f = path.join('public', 'terrain', spec.terrain + ext);
  if (!fs.existsSync(f)) { console.error(`missing ${f}: run scripts/terrain.py ${spec.terrain} first`); process.exit(1); }
}
const chromiumOptions = {gl};
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), symlinkPublicDir: true});
process.on('exit', () => { try { fs.rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
const outDir = path.join('out', 'war3d');
fs.mkdirSync(outDir, {recursive: true});

for (const {name, spec} of specs) {
  const inputProps = {spec};
  const composition = await selectComposition({serveUrl, id: 'War3D', inputProps, chromiumOptions});
  if (still) {
    const files = [];
    const times = [0.06, 0.25, 0.45, 0.62, 0.8, 0.96].map((k) => +(spec.end * k).toFixed(1));
    for (const t of times) {
      const out = path.join(outDir, `_still_${files.length}.png`);
      await renderStill({composition, serveUrl, output: out, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(t * 30)), scale: 0.5, chromiumOptions});
      files.push(out);
    }
    const W = 960, H = 540;
    const cells = files.map((_, i) => `[${i}:v]drawtext=text='${times[i]}s':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black@0.7[c${i}]`);
    const layout = files.map((_, i) => `${(i % 3) * W}_${Math.floor(i / 3) * H}`).join('|');
    const sheet = path.join(outDir, `${name}_stills.jpg`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...files.flatMap((p) => ['-i', p]), '-filter_complex', `${cells.join(';')};${files.map((_, i) => `[c${i}]`).join('')}xstack=inputs=6:layout=${layout}:fill=black[o]`, '-map', '[o]', '-frames:v', '1', '-q:v', '3', sheet]);
    files.forEach((f) => fs.unlinkSync(f));
    console.log(`sheet ${sheet}`);
    continue;
  }
  const out = path.join(outDir, `${name}.mp4`);
  const T0 = Date.now();
  let last = 0;
  await renderMedia({composition, serveUrl, codec: 'h264', outputLocation: out, inputProps, muted: true, pixelFormat: 'yuv420p', crf: 18, concurrency: 2, chromiumOptions,
    onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p > last) { last = p; console.log(`  ${p * 10}%`); } }});
  console.log(`rendered ${out} (${spec.end}s)`);
  logTime({what: 'render', id: `War3D ${name}`, videoSec: Number(spec.end), sec: (Date.now() - T0) / 1000, note: '3D software GL'});
  if (video) {
    const dest = path.join(VIDEO_STUDIO, 'videos', video, 'assets', `${name}.mp4`);
    if (!fs.existsSync(path.dirname(dest))) { console.error(`no ${path.dirname(dest)}`); process.exit(1); }
    fs.copyFileSync(out, dest);
    console.log(`delivered -> ${dest}`);
  }
}
process.exit(0);
