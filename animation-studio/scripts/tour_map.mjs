// CITY TOUR map pages (city-tour skill): hand-drawn watercolour sketchbook map, 1080x1920, 24 fps, silent.
// Everything comes from jobs/<video>/tour.json -> "map" (see .claude/skills/city-tour/SKILL.md for the format).
//   PAGE=intro  (6 s)  the map draws itself, the first pin pulses
//   PAGE=hopN   (3 s)  legs 1..N-1 stay, leg N runs (dotted footsteps "walk", red dashes "auto", blue dashes "boat"), next pin pulses
//   PAGE=end    (5 s)  whole route + closing lines
// Usually run through scripts/tour.py. By hand (render in <=3 s chunks: the canvas engine leaks memory on long runs):
//   VIDEO=<video> PAGE=hop1 node scripts/tour_map.mjs sheet 0.4,1.5,2.9
//   VIDEO=<video> PAGE=intro WC_FROM=0 WC_LEN=3 node scripts/tour_map.mjs render
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SK = path.join(ROOT, "vendor/skills/handdrawn"), LIB = path.join(SK, "lib");
const { GlobalFonts } = await import(path.join(SK, "node_modules/@napi-rs/canvas/index.js"));
GlobalFonts.registerFromPath(path.join(ROOT, "public/fonts/Kalam-Bold.ttf"), "Kalam");
const { clamp, catmull, ellPts } = await import(path.join(LIB, "core.mjs"));
const { fibrePaper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { run } = await import(path.join(LIB, "film.mjs"));

const VIDEO = process.env.VIDEO; if (!VIDEO) { console.error("set VIDEO=<video name>"); process.exit(1); }
const TOUR = JSON.parse(fs.readFileSync(path.join(ROOT, "jobs", VIDEO, "tour.json"), "utf8")), M = TOUR.map;
const PAGE = process.env.PAGE || "intro";
const NLEGS = M.legs.length;
const HOP = PAGE.startsWith("hop") ? Number(PAGE.slice(3)) : PAGE === "end" ? NLEGS + 1 : 0;
const INTRO = PAGE === "intro", END = PAGE === "end";
const W = 1080, H = 1920, FPS = 24, DUR = INTRO ? 6 : END ? 5 : 3;
const rv = (t, a, d) => clamp((t - a) / d);
const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const prep = (pts) => { const P = catmull(pts, false), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L[L.length - 1] }; };
const LEGP = M.legs.map((g) => ({ m: g.mode, ...prep(g.pts) }));
const at = (g, s) => { const { P, L } = g; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = clamp((s - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k, Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; };
const PIN = Object.fromEntries(M.pins.map((p) => [p.id, p]));

function drawLeg(ctx, g, k, t, live) {
  const S = k * g.len; if (S <= 0) return;
  ctx.save();
  if (g.m === "walk") { ctx.fillStyle = "#5A4636"; let n = 0; for (let s = 6; s < S; s += 17, n++) { const [x, y, a] = at(g, s), o = (n % 2 ? 1 : -1) * 6; ctx.save(); ctx.translate(x - Math.sin(a) * o, y + Math.cos(a) * o); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.2, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  else { ctx.strokeStyle = g.m === "boat" ? "#2F6FA0" : "#C8472F"; ctx.lineWidth = 7; ctx.lineCap = "round"; for (let s = 0; s < S - 4; s += 34) { const a = at(g, s), b = at(g, Math.min(S, s + 18)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  if (live && k < 1) {
    const [ax, ay, ang] = at(g, S);
    if (g.m === "walk") { const bob = Math.abs(Math.sin(t * 9)) * 4; ctx.translate(ax, ay - 30 - bob);
      ctx.fillStyle = "#E0782F"; ctx.beginPath(); ctx.moveTo(-11, 26); ctx.lineTo(-7, -2); ctx.quadraticCurveTo(0, -8, 7, -2); ctx.lineTo(11, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3b2a1f"; ctx.beginPath(); ctx.arc(0, -14, 9, 0, 7); ctx.fill();
    } else if (g.m === "boat") { const bob = Math.sin(t * 5) * 2; ctx.translate(ax, ay - 8 + bob); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      ctx.fillStyle = "#3F74B8"; ctx.beginPath(); ctx.moveTo(-34, -6); ctx.lineTo(34, -6); ctx.lineTo(24, 8); ctx.lineTo(-24, 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1E1612"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.arc(-8, -14, 7, 0, 7); ctx.arc(10, -14, 7, 0, 7); ctx.fill();
    } else { const bob = Math.sin(t * 12) * 1.6; ctx.translate(ax, ay - 14 + bob); if (Math.cos(ang) < 0) ctx.scale(-1, 1);
      ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-30, -62); ctx.lineTo(12, -64); ctx.lineTo(26, -30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#2F7D4F"; ctx.fillRect(-36, -32, 70, 24); ctx.fillStyle = "#F3EBDA"; ctx.fillRect(-20, -56, 26, 20);
      ctx.strokeStyle = "#1E1612"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-30, -62); ctx.lineTo(12, -64); ctx.lineTo(26, -30); ctx.lineTo(34, -30); ctx.lineTo(34, -8); ctx.lineTo(-36, -8); ctx.lineTo(-36, -32); ctx.stroke();
      ctx.fillStyle = "#1E1612"; for (const wx of [-20, 20]) { ctx.beginPath(); ctx.arc(wx, -5, 9, 0, 7); ctx.fill(); } }
  }
  ctx.restore();
}

function page(p, t, full) {
  const R = (a, d) => (full || !INTRO ? 1 : rv(t, a, d)), B = { boil: 6, t, jitter: .6 }, ctx = p.ctx;
  p.begin("title", R(0.2, 1.0), { t }); p.text(M.title, 540, 330, { size: M.title.length > 12 ? 120 : 160, font: "Kalam" }); p.end();
  p.begin("sub", R(0.9, .8), { t }); p.text(END ? (M.end_sub || M.sub) : M.sub, 540, 406, { size: 50, font: "Kalam", color: "#B5482E" }); p.stroke([[330, 430], [540, 437], [750, 428]], { w: 3, color: "#B5482E" }); p.end();
  (M.hills || []).forEach((h, i) => { p.begin("hill" + i, R(0.8 + i * .1, 1.2), B); const base = Math.max(...h.map((q) => q[1])) + 40, a = h[0], b = h[h.length - 1];
    p.wash([a, ...h, b, [b[0], base], [b[0] - 4, base], [a[0] + 4, base], [a[0], base]], ["#8FB59E", "#7FAE8E", "#A9C8BC"][i % 3], { alpha: .7, round: true }); p.stroke(h, { w: 4 }); p.end(); });
  (M.areas || []).forEach((ar, i) => { p.begin("area" + i, R(0.7, 1.2), B); p.wash(ar.pts, ar.color || "#7EC8C4", { alpha: .8, round: true }); p.stroke([...ar.pts, ar.pts[0]], { w: 3.4 });
    if (ar.label) p.text(ar.label[0], ar.label[1], ar.label[2], { size: 40, font: "Kalam", color: "#1F5F68", rot: ar.label[3] || 0 }); p.end(); });
  (M.roads || []).forEach((rd, i) => { p.begin("road" + i, R(0.9, 1.2), B); p.stroke(rd, { w: 14, color: "#D9C9A8", taper: .1 }); p.stroke(rd, { w: 3, color: "#8A7456", taper: .1 }); p.end(); });
  if (M.river) { const rw = M.river.width || 54;
    p.begin("river", R(0.6, 1.5), B);
    const L = [], Rr = [], C = catmull(M.river.pts, false);
    for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const n = Math.hypot(nx, ny) || 1; L.push([C[i][0] + nx / n * rw, C[i][1] + ny / n * rw]); Rr.push([C[i][0] - nx / n * rw, C[i][1] - ny / n * rw]); }
    p.wash([...L, ...Rr.slice().reverse()], "#7EC8C4", { alpha: .82, sharp: true, ox: C[0][0], oy: C[0][1] });
    p.stroke(L.filter((_, i) => i % 3 === 0), { w: 3.6 }); p.stroke(Rr.filter((_, i) => i % 3 === 0), { w: 3.6 });
    for (let i = 3; i < C.length - 2; i += 5) p.stroke([[C[i][0] - 16, C[i][1]], [C[i][0], C[i][1] - 5], [C[i][0] + 16, C[i][1]]], { w: 2.2, wt: .12, color: "#3F8F96" });
    if (M.river.label) p.text(M.river.label[0], M.river.label[1], M.river.label[2], { size: 46, font: "Kalam", color: "#1F5F68", rot: M.river.label[3] || 0 });
    p.end(); }
  (M.bridges || []).forEach((br, i) => { const [x0, y0] = br.a, [x1, y1] = br.b, c = br.closed ? "#8A7456" : undefined;
    p.begin("br" + i, R(1.7 + i * .2, .8), B);
    p.stroke([[x0, y0], [x1, y1]], { w: 6, smooth: false, color: c }); p.stroke([[x0, y0 - 14], [(x0 + x1) / 2, (y0 + y1) / 2 - 2], [x1, y1 - 14]], { w: 2.4, color: c });
    p.stroke([[x0 + 8, y0 + 3], [x0 + 8, y0 - 22]], { w: 3.4, smooth: false }); p.stroke([[x1 - 8, y1 - 3], [x1 - 8, y1 - 28]], { w: 3.4, smooth: false });
    if (br.closed) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; p.stroke([[cx - 18, cy - 20], [cx + 18, cy + 16]], { w: 5, color: "#C8472F", smooth: false }); p.stroke([[cx + 18, cy - 20], [cx - 18, cy + 16]], { w: 5, color: "#C8472F", smooth: false }); }
    p.text(br.name, br.label[0], br.label[1], { size: br.closed ? 30 : 36, font: "Kalam", color: br.closed ? "#8A7456" : "#5A4636", align: br.label[2] || "left" }); p.end(); });
  M.pins.forEach((pn, i) => { const [x, y] = pn.at, [lx, ly, al] = pn.label;
    p.begin("pin/" + pn.id, R(2.0 + i * .2, .8), B); p.wash(ellPts(x, y, 15, 15, 12), "#C8472F", { alpha: .95 }); p.ring(x, y, 24, 24, { w: 3 });
    p.text(pn.name, lx, ly, { size: 48, font: "Kalam", align: al || "center" }); if (pn.sub) p.text(pn.sub, lx, ly + 40, { size: 30, font: "Kalam", color: "#B5482E", align: al || "center" }); p.end(); });
  p.begin("north", R(1.4, .7), B); p.stroke([[990, 560], [990, 490]], { w: 3.4, smooth: false }); p.stroke([[976, 512], [990, 488], [1004, 512]], { w: 3.4, smooth: false }); p.text("N", 990, 474, { size: 34, font: "Kalam" }); p.end();
  p.begin("note", R(3.0, .8), { t }); p.text(M.note || "naksha sanketik hai, naap se nahi", 540, 1650, { size: 30, font: "Kalam", color: "#8A7456" }); p.end();
  if (END) {
    (M.end_notes || []).forEach((s, i) => { p.begin("en" + i, full ? 1 : rv(t, 0.6 + i * .4, 1.0), { t }); p.text(s, 540, 1700 + i * 44, { size: 30, font: "Kalam", color: "#8A7456" }); p.end(); });
    if (M.end_line) { p.begin("endline", full ? 1 : rv(t, 1.6, 1.2), { t }); p.text(M.end_line, 540, 500, { size: 54, font: "Kalam", color: "#B5482E" }); p.end(); }
  }
  for (let i = 0; i < Math.min(HOP, NLEGS); i++) { const live = i === HOP - 1 && !END; drawLeg(ctx, LEGP[i], !live || full ? 1 : eio((t - 0.3) / 2.2), t, live); }
  const target = INTRO ? PIN[M.start]?.at : END ? null : M.legs[HOP - 1].pts[M.legs[HOP - 1].pts.length - 1];
  const po = INTRO ? rv(t, 3.2, .6) : 1;
  if (target && po > 0 && !full) { const ph = (t * 1.1) % 1; ctx.save(); ctx.strokeStyle = "#C8472F"; ctx.lineWidth = 4; ctx.globalAlpha = po * (1 - ph); ctx.beginPath(); ctx.arc(target[0], target[1], 26 + ph * 46, 0, 7); ctx.stroke(); ctx.restore(); }
  const fin = M.finale && PIN[M.finale];
  if (fin && (END || HOP === NLEGS)) { const fo = END || full ? 1 : rv(t, 2.4, .5), [fx, fy0] = fin.at, fy = fy0 - 48, fl = 1 + .15 * Math.sin(t * 13) + .08 * Math.sin(t * 23);
    if (fo > 0) { ctx.save(); ctx.globalAlpha = fo; const g = ctx.createRadialGradient(fx, fy - 20, 3, fx, fy - 20, 110); g.addColorStop(0, "rgba(255,226,150,.8)"); g.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = g; ctx.fillRect(fx - 120, fy - 140, 240, 240);
      for (const [dx, s, col] of [[-14, 1, "#F08A24"], [14, 1, "#F08A24"], [0, 1.5, "#FFD76A"]]) { const hh = 30 * s * fl, sw = Math.sin(t * 9 + dx) * 4; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx + dx, fy); ctx.quadraticCurveTo(fx + dx - 9 * s, fy - hh * .45, fx + dx + sw, fy - hh); ctx.quadraticCurveTo(fx + dx + 9 * s, fy - hh * .45, fx + dx, fy); ctx.fill(); }
      ctx.restore(); } }
}

const FROM = Number(process.env.WC_FROM || 0), LENS = Number(process.env.WC_LEN || DUR), OFF = Math.round(FROM * FPS), REN = process.argv[2] === "render";
run({
  name: `map_${PAGE}` + (process.env.WC_FROM ? `_${String(FROM).padStart(2, "0")}` : ""), W, H, fps: FPS, dur: REN ? LENS : DUR,
  out: path.join(ROOT, "out/tour", VIDEO, "parts"), sheetScale: .28,
  setup(ctx) { const pen = new Pen(ctx); page(pen, 0, true); return { pen, paper: fibrePaper(W, H), finish: filmFinish(W, H, { grain: .1 }) }; },
  frame(ctx, t, i, S) { const k = REN ? OFF : 0; ctx.drawImage(S.paper, 0, 0); page(S.pen, t + k / FPS, false); S.finish(ctx, i + k); },
});
