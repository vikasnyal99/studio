// Render-time log: every engine appends one line to out/render_times.jsonl.
//   import {logTime} from './timelog.mjs';  logTime({what: 'render', id, videoSec, sec, note})
//   node scripts/timelog.mjs            -> table of the last 30 entries + average minutes per 20 s of video per id
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out', 'render_times.jsonl');
export const logTime = (e) => {
  fs.mkdirSync(path.dirname(FILE), {recursive: true});
  const row = {when: new Date().toISOString().slice(0, 16).replace('T', ' '), ...e, sec: Math.round(e.sec)};
  fs.appendFileSync(FILE, JSON.stringify(row) + '\n');
  const per20 = e.videoSec ? ` = ${((e.sec / e.videoSec) * 20 / 60).toFixed(1)} min per 20 s of video` : '';
  console.log(`time ${e.what} ${e.id}: ${fmt(e.sec)}${e.videoSec ? ` for ${e.videoSec.toFixed(1)} s` : ''}${per20}`);
};
export const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!fs.existsSync(FILE)) { console.log('no renders logged yet'); process.exit(0); }
  const rows = fs.readFileSync(FILE, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  console.log('when              what     id                          video    took     note');
  for (const r of rows.slice(-30)) console.log(`${r.when}  ${String(r.what).padEnd(8)} ${String(r.id).padEnd(27)} ${(r.videoSec ? r.videoSec.toFixed(1) + ' s' : '-').padEnd(8)} ${fmt(r.sec).padEnd(8)} ${r.note ?? ''}`);
  const by = {};
  for (const r of rows) if (r.what === 'render' && r.videoSec) { (by[r.id] ??= {v: 0, s: 0, n: 0}); by[r.id].v += r.videoSec; by[r.id].s += r.sec; by[r.id].n++; }
  console.log('\naverage per 20 s of video (full renders):');
  for (const [id, a] of Object.entries(by)) console.log(`  ${id.padEnd(27)} ${((a.s / a.v) * 20 / 60).toFixed(1)} min  (${a.n} render${a.n > 1 ? 's' : ''})`);
}
