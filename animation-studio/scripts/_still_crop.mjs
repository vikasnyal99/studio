import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'child_process';
import path from 'path';
const [id, out, crop, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl, id});
const files = [];
for (const f of frames) { const o = `out/stills/${id}_full_${f}.png`; await renderStill({composition: comp, serveUrl, output: o, frame: Number(f)}); files.push(o); }
execFileSync('ffmpeg', ['-hide_banner','-loglevel','error','-y', ...files.flatMap((f)=>['-i',f]), '-filter_complex', files.map((_,i)=>`[${i}]crop=${crop}[c${i}]`).join(';')+';'+files.map((_,i)=>`[c${i}]`).join('')+`hstack=inputs=${files.length}`, out]);
console.log(out);
