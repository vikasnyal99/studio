// Render a few stills of a composition to one contact sheet: node scripts/still-frames.mjs <id> <out.jpg> f1 f2 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'child_process';
import path from 'path';
const [id, out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id});
const files = [];
for (const f of frames) {
  const o = `out/stills/${id}_${f}.jpg`;
  await renderStill({composition: comp, serveUrl, output: o, frame: Number(f), imageFormat: 'jpeg', scale: 0.4});
  files.push(o);
}
execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `hstack=inputs=${files.length}`, out]);
console.log(out);
