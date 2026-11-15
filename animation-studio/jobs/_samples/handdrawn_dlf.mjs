// Style sample (13 Nov 2026): hand-drawn brush + watercolour look, same DLF charpai scene as the other samples.
//   node jobs/_samples/handdrawn_dlf.mjs sheet 1,3,5,7,9   |   node jobs/_samples/handdrawn_dlf.mjs render
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SK = path.join(HERE, "../../vendor/skills/handdrawn");
const LIB = path.join(SK, "lib");
const { GlobalFonts } = await import(path.join(SK, "node_modules/@napi-rs/canvas/index.js"));
GlobalFonts.registerFromPath(path.join(HERE, "../../public/fonts/Kalam-Bold.ttf"), "Kalam");
const { clamp, lerp, eOut, ellPts } = await import(path.join(LIB, "core.mjs"));
const { fibrePaper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { person } = await import(path.join(LIB, "rigs/bean.mjs"));
const { run } = await import(path.join(LIB, "film.mjs"));

const W = 1920, H = 1080, FPS = 24, DUR = 10, G = 830;
const rv = (t, a, d) => clamp((t - a) / d);

function scene(p, t, full) {
  const R = (a, d) => (full ? 1 : rv(t, a, d));
  const B = { boil: 8, t };
  // sun
  p.begin("sun", R(0.2, 1.0), B); p.wash(ellPts(1500, 300, 110, 110, 20), "#F2B544", { alpha: .8 }); p.ring(1500, 300, 112, 112, { w: 4 }); p.end();
  // ground line + field strokes
  p.begin("ground", R(0.3, 1.2), B);
  p.wash([[0, G], [W, G], [W, H], [0, H]], "#D9B77C", { alpha: .55, ox: 960, oy: G });
  p.stroke([[40, G], [500, G - 6], [1000, G + 4], [1500, G - 4], [1880, G]], { w: 6 });
  for (let i = 0; i < 9; i++) p.stroke([[120 + i * 200, G + 70 + (i % 3) * 45], [230 + i * 200, G + 64 + (i % 3) * 45]], { w: 3.5, wt: .3 });
  p.end();
  // hut
  p.begin("hut", R(0.9, 1.3), B);
  p.wash([[190, G], [190, G - 190], [470, G - 190], [470, G]], "#C98B5B", { alpha: .8 });
  p.wash([[150, G - 185], [330, G - 330], [510, G - 185]], "#8A5A3A", { alpha: .85 });
  p.box(190, G - 190, 280, 190, { w: 5 });
  p.stroke([[150, G - 185], [330, G - 330], [510, G - 185]], { w: 5.5, smooth: false });
  p.wash([[300, G], [300, G - 110], [360, G - 110], [360, G]], "#5A3A26", { alpha: .9 }); p.box(300, G - 110, 60, 110, { w: 3.5 });
  p.end();
  // tree
  p.begin("tree", R(1.5, 1.4), B);
  p.stroke([[650, G], [655, G - 150], [640, G - 300]], { w: 12, taper: .4 });
  p.stroke([[652, G - 200], [700, G - 290]], { w: 7 });
  p.wash(ellPts(640, G - 380, 150, 120, 22), "#6FA45A", { alpha: .8 }); p.wash(ellPts(740, G - 320, 90, 80, 18), "#8DB872", { alpha: .7 });
  p.ring(640, G - 380, 152, 122, { w: 4.5 }); p.ring(740, G - 320, 92, 82, { w: 3.5 });
  p.end();
  // charpai
  p.begin("charpai", R(2.4, 1.0), B);
  p.wash([[900, G - 70], [1250, G - 70], [1250, G - 52], [900, G - 52]], "#C9A36A", { alpha: .85 });
  p.box(900, G - 70, 350, 18, { w: 4.5 });
  p.stroke([[915, G - 52], [912, G]], { w: 6, smooth: false }); p.stroke([[1235, G - 52], [1238, G]], { w: 6, smooth: false });
  for (let i = 0; i < 10; i++) p.stroke([[925 + i * 33, G - 68], [935 + i * 33, G - 54]], { w: 2.2, wt: .15 });
  p.end();
  // villager (turban, moustache) standing by the charpai
  p.begin("villager", R(3.2, 1.0), B);
  person(p, 860, G, 1.15, { hat: "turban", mustache: true, shirt: "#EFE3C4", skin: "#C68A5A", look: 4, arms: [14, 24] }, t);
  p.end();
  // visitor: white kurta, shawl; walks in from the right and stops
  const k = full ? 1 : eOut(rv(t, 4.2, 2.6)), x = lerp(2080, 1330, k), moving = !full && t > 4.2 && k < .985;
  p.begin("visitor", 1, B);
  person(p, x, G, 1.15, { shirt: "#FBF7EE", sash: "#A58E6A", skin: "#D9A273", flip: true, look: -4, walk: moving ? t * 8 : undefined, arms: [16, 16] }, t);
  p.end();
  // lettering that writes itself
  p.begin("title", R(1.0, 1.4), { t }); p.text("Gurgaon ka ek gaon", 900, 150, { size: 92, font: "Kalam" }); p.end();
  p.begin("line2", R(7.0, 1.3), { t }); p.text("Zameen ka naam tak nahi leta.", 900, 250, { size: 62, font: "Kalam", color: "#D0312D" }); p.end();
}

run({
  name: "handdrawn_dlf", W, H, fps: FPS, dur: DUR, out: path.join(process.cwd(), "out/samples"), sheetScale: .3,
  setup(ctx) { const pen = new Pen(ctx); scene(pen, 0, true); return { pen, paper: fibrePaper(W, H), finish: filmFinish(W, H, { grain: .1 }) }; },
  frame(ctx, t, i, S) { ctx.drawImage(S.paper, 0, 0); scene(S.pen, t, false); S.finish(ctx, i); },
});
