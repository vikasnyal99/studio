// Cut vertical Shorts out of a finished video-studio video.
//
//   node scripts/shorts.mjs <video> [name ...] [--still]
//
// Reads ../video-studio/videos/<video>/shorts.json:
//   {"shorts": {"s_name": {"pieces": [[from, to], ...], "title": "..<b>gold</b>..", "captions": [[sec, "text"], ...]}}}
// Seconds are the finished video's own (output/final.mp4 = the narration timeline of scenes.json). Camera scenes in
// scenes.json become "face" spans (speaker fills the 9:16 frame); everything else is shown whole over a blur.
// Renders WITH sound to ../video-studio/videos/<video>/output/shorts/<name>.mp4. --still: one PNG per short at 30%.
import fs from 'fs';
import path from 'path';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';

const VIDEO_STUDIO = process.env.VIDEO_STUDIO || path.resolve('..', 'video-studio');
const args = process.argv.slice(2);
const still = args.includes('--still');
const [video, ...only] = args.filter((a) => !a.startsWith('--'));
if (!video) {
  console.error('Usage: node scripts/shorts.mjs <video> [name ...] [--still]');
  process.exit(1);
}
const vdir = path.join(VIDEO_STUDIO, 'videos', video);
const shorts = JSON.parse(fs.readFileSync(path.join(vdir, 'shorts.json'), 'utf8')).shorts;
const scenes = JSON.parse(fs.readFileSync(path.join(vdir, 'scenes.json'), 'utf8'));
const sc = scenes.scenes;
const modes = sc.map((s, i) => [s.t, i + 1 < sc.length ? sc[i + 1].t : scenes.duration, s.type])
  .filter((m) => m[2] === 'camera').map(([a, b]) => [a, b, 'face']);
// the finished video goes into public/ before bundling (the bundle snapshots public/)
const pub = path.join('public', 'jobs', video);
fs.mkdirSync(pub, {recursive: true});
// shorts.json may name another source file (e.g. the version actually uploaded): {"source": "shorts_src/x.mp4"}
const srcRel = JSON.parse(fs.readFileSync(path.join(vdir, 'shorts.json'), 'utf8')).source ?? 'output/final.mp4';
const src = path.join(vdir, srcRel);
const dst = path.join(pub, path.basename(srcRel));
if (!fs.existsSync(dst) || fs.statSync(dst).mtimeMs < fs.statSync(src).mtimeMs) fs.copyFileSync(src, dst);
// "auto": true -> reframe shots made from scenes.json: real clips stay a framed 16:9 ('fit'), graphic scenes
// (person, card, timeline, icons, balance, chain, pills, collage, title) are rebuilt natively in 9:16 ('v', VGraphic.tsx).
// "override": {"<scene t>": {m, g...}} replaces the shot for one scene (e.g. an animated clip -> 'v' donut / stack).
const vdirPub = path.join(pub, 'v');
const GRAPHIC = new Set(['person', 'card', 'timeline', 'icons', 'balance', 'chain', 'pills', 'collage', 'title']);
const copyTo = (from, to) => { if (fs.existsSync(from) && !fs.existsSync(to)) { fs.mkdirSync(path.dirname(to), {recursive: true}); fs.copyFileSync(from, to); } };
const autoShots = (spec) => {
  const ov = spec.override ?? {};
  const shots = [];
  sc.forEach((s, i) => {
    const end = i + 1 < sc.length ? sc[i + 1].t : scenes.duration ?? 1e9;
    if (!spec.pieces.some(([a, b]) => s.t < b && end > a)) return;
    // real clips are shown whole in a designed vertical frame ('frame': no crop, no zoom), context line under, credit label
    const clipShot = {t: s.t, m: 'frame', cap: s.cap, label: s.credit};
    const ok = [String(s.t), s.t.toFixed(1), s.t.toFixed(2)].find((k) => ov[k]);
    let shot = ok ? {t: s.t, label: s.credit, ...ov[ok]} : GRAPHIC.has(s.type) ? {t: s.t, m: 'v', g: s} : clipShot;
    // an override {"g": {...}} without a type patches the scene's own data (e.g. headline + crop for an article)
    if (shot.m === 'v' && shot.g && !shot.g.type) shot.g = {...s, ...shot.g};
    if (shot.g) shot.g = {t: s.t, ...shot.g};
    // article screenshots: pass the size, and drop a right-hand ad sidebar on wide pages (main column only)
    if (shot.g?.type === 'card' && /\.png$/i.test(shot.g.img ?? '')) {
      const b = fs.readFileSync(path.join(vdir, 'assets', shot.g.img));
      const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
      shot.g = {crop: w / h > 1.9 ? [0, 0, 0.72, 1] : [0, 0, 1, 1], ...shot.g, size: [w, h]};
    }
    const g = shot.g;
    if (g) {
      for (const f of [g.img, ...(g.imgs ?? []).map((x) => x[0])].filter(Boolean)) copyTo(path.join(vdir, 'assets', f), path.join(vdirPub, f));
      for (const ic of [...(g.tiles ?? []).map((x) => x[0]), g.left?.[0], g.right?.[0]].filter(Boolean))
        copyTo(path.join(VIDEO_STUDIO, 'library', 'icons', `${ic}.svg`), path.join(vdirPub, 'icons', `${ic}.svg`));
    }
    shots.push(shot);
  });
  return shots;
};
// copy images/icons before bundling (the bundle snapshots public/)
for (const n of Object.keys(shorts)) if (shorts[n].auto) autoShots(shorts[n]);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
// each bundle is a full copy of public/ (~2.5 GB); 70 left in /tmp filled the disk on 31 Oct 2026
process.on('exit', () => { try { fs.rmSync(serveUrl, {recursive: true, force: true}); } catch {} });
const out = path.join(vdir, 'output', 'shorts');
fs.mkdirSync(out, {recursive: true});
for (const name of only.length ? only : Object.keys(shorts)) {
  const spec = {modes, ...shorts[name], video: `jobs/${video}/${path.basename(srcRel)}`};
  if (spec.auto) Object.assign(spec, {layout: 'reframe', shots: autoShots(spec), imgBase: `jobs/${video}/v`});
  const inputProps = {spec};
  const composition = await selectComposition({serveUrl, id: 'ShortCut', inputProps});
  if (still) {
    // STILL_SECS="3,10,20" -> one PNG per second mark (<name>_<sec>.png); default one frame at 30%
    const secs = process.env.STILL_SECS ? process.env.STILL_SECS.split(',').map(Number).filter((x) => x * 30 < composition.durationInFrames) : null;
    for (const sec of secs ?? [null]) {
      const file = path.join(out, sec === null ? `${name}.png` : `${name}_${sec}.png`);
      await renderStill({composition, serveUrl, output: file, inputProps, scale: secs ? 0.4 : 1,
        frame: sec === null ? Number(process.env.STILL_FRAME ?? Math.floor(composition.durationInFrames * 0.3)) : Math.round(sec * 30)});
      console.log('still', file);
    }
    continue;
  }
  const file = path.join(out, `${name}.mp4`);
  await renderMedia({composition, serveUrl, codec: 'h264', crf: 16, outputLocation: file, inputProps, pixelFormat: 'yuv420p', concurrency: Number(process.env.CONC ?? 4)});
  console.log(`rendered ${name} (${(composition.durationInFrames / 30).toFixed(1)}s) -> ${file}`);
}
