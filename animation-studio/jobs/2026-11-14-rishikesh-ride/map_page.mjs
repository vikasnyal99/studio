// Sketchbook MAP PAGE for the city tour (14 Nov 2026): 6 s, 1080x1920, silent. Hand-drawn watercolour.
// A schematic map of Rishikesh draws itself, then a dashed route runs from Tapovan to Triveni Ghat with a tiny auto.
// The map is a sketch, not to scale: the page says so. Places per idea-generator/strategy/rishikesh-city-tour-2026-11-14.md.
//   node jobs/2026-11-14-rishikesh-ride/map_page.mjs sheet 1,2.5,4,5.5
//   WC_FROM=0 WC_LEN=3 node jobs/2026-11-14-rishikesh-ride/map_page.mjs render   (render in 3 s chunks, then join)
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SK = path.join(HERE, "../../vendor/skills/handdrawn");
const LIB = path.join(SK, "lib");
const { GlobalFonts } = await import(path.join(SK, "node_modules/@napi-rs/canvas/index.js"));
GlobalFonts.registerFromPath(path.join(HERE, "../../public/fonts/Kalam-Bold.ttf"), "Kalam");
const { clamp, catmull, ellPts } = await import(path.join(LIB, "core.mjs"));
const { fibrePaper, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { run } = await import(path.join(LIB, "film.mjs"));

const W = 1080, H = 1920, FPS = 24, DUR = 6;
const rv = (t, a, d) => clamp((t - a) / d);
const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const RIVER = [[850, 500], [800, 620], [700, 780], [640, 940], [580, 1100], [480, 1280], [420, 1440], [400, 1560]];
const ROUTE = catmull([[640, 560], [610, 680], [520, 830], [460, 990], [400, 1150], [310, 1310], [262, 1440]], false);
const LEN = (() => { const c = [0]; for (let i = 1; i < ROUTE.length; i++) c.push(c[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1])); return c; })();
const at = (s) => { let i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; const k = (s - LEN[i - 1]) / ((LEN[i] - LEN[i - 1]) || 1); return [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * k, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * k, Math.atan2(ROUTE[i][1] - ROUTE[i - 1][1], ROUTE[i][0] - ROUTE[i - 1][0])]; };

function page(p, t, full) {
  const R = (a, d) => (full ? 1 : rv(t, a, d)), B = { boil: 6, t, jitter: .6 }, ctx = p.ctx;
  p.begin("title", R(0.2, 1.0), { t }); p.text("Rishikesh", 540, 340, { size: 160, font: "Kalam" }); p.end();
  p.begin("sub", R(0.9, .8), { t }); p.text("ek shaam ka safar", 540, 416, { size: 50, font: "Kalam", color: "#B5482E" }); p.stroke([[330, 440], [540, 447], [750, 438]], { w: 3, color: "#B5482E" }); p.end();
  // hills on both sides
  p.begin("hills", R(0.8, 1.2), B);
  const h1 = [[50, 720], [130, 610], [220, 680], [320, 580], [420, 690]];
  p.wash([h1[0], ...h1, h1[4], [420, 740], [416, 740], [54, 740], [50, 740]], "#8FB59E", { alpha: .7, round: true }); p.stroke(h1, { w: 4 });
  const h2 = [[860, 900], [930, 790], [990, 850], [1040, 770]];
  p.wash([h2[0], ...h2, h2[3], [1040, 930], [1036, 930], [864, 930], [860, 930]], "#7FAE8E", { alpha: .7, round: true }); p.stroke(h2, { w: 4 });
  const h3 = [[60, 1250], [120, 1180], [190, 1230]];
  p.wash([h3[0], ...h3, h3[2], [190, 1262], [186, 1262], [64, 1262], [60, 1262]], "#A9C8BC", { alpha: .7, round: true }); p.stroke(h3, { w: 3.4 });
  p.end();
  // the Ganga: a ribbon of wash with inked banks
  p.begin("river", R(0.6, 1.5), B);
  const L = [], Rr = [], C = catmull(RIVER, false);
  for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const n = Math.hypot(nx, ny) || 1; const w = 54; L.push([C[i][0] + nx / n * w, C[i][1] + ny / n * w]); Rr.push([C[i][0] - nx / n * w, C[i][1] - ny / n * w]); }
  p.wash([...L, ...Rr.reverse()], "#7EC8C4", { alpha: .82, sharp: true, ox: 800, oy: 560 });
  p.stroke(L.filter((_, i) => i % 3 === 0), { w: 3.6 }); p.stroke(Rr.reverse().filter((_, i) => i % 3 === 0), { w: 3.6 });
  for (let i = 3; i < C.length - 2; i += 5) p.stroke([[C[i][0] - 16, C[i][1]], [C[i][0], C[i][1] - 5], [C[i][0] + 16, C[i][1]]], { w: 2.2, wt: .12, color: "#3F8F96" });
  p.text("Ganga", 646, 905, { size: 46, font: "Kalam", color: "#1F5F68", rot: -1.2 });
  p.end();
  // bridges
  p.begin("bridges", R(1.7, 1.0), B);
  for (const [x0, y0, x1, y1, name, lx, ly] of [[722, 640, 852, 690, "Bajrang Setu", 846, 742], [560, 1000, 690, 1052, "Janki Setu", 708, 1090]]) {
    p.stroke([[x0, y0], [x1, y1]], { w: 6, smooth: false }); p.stroke([[x0, y0 - 14], [(x0 + x1) / 2, (y0 + y1) / 2 - 2], [x1, y1 - 14]], { w: 2.4 });
    p.stroke([[x0 + 8, y0 + 3], [x0 + 8, y0 - 22]], { w: 3.4, smooth: false }); p.stroke([[x1 - 8, y1 - 3], [x1 - 8, y1 - 28]], { w: 3.4, smooth: false });
    p.text(name, lx, ly, { size: 36, font: "Kalam", color: "#5A4636", align: "left" });
  }
  p.end();
  // east bank: ashrams
  p.begin("ashram", R(2.0, .9), B);
  const sx = 812, sy = 880, sh = [[sx - 26, sy], [sx - 26, sy - 40], [sx - 22, sy - 76], [sx, sy - 106], [sx + 22, sy - 76], [sx + 26, sy - 40], [sx + 26, sy]];
  p.wash(sh, "#EBD9B0", { alpha: .9, round: true }); p.stroke(sh, { w: 3.2 }); p.wash([[sx + 2, sy - 130], [sx + 24, sy - 122], [sx + 2, sy - 112]], "#E0782F", { alpha: .95 }); p.stroke([[sx, sy - 106], [sx, sy - 132]], { w: 2.4, smooth: false });
  p.text("Swarg Ashram", 800, 926, { size: 34, font: "Kalam", color: "#5A4636" });
  p.end();
  // start and end pins
  p.begin("pins", R(2.0, 1.0), B);
  p.wash(ellPts(640, 560, 17, 17, 12), "#C8472F", { alpha: .95 }); p.ring(640, 560, 26, 26, { w: 3.2 });
  p.text("Tapovan", 606, 548, { size: 52, font: "Kalam", align: "right" });
  p.text("cafe · yoga", 606, 592, { size: 32, font: "Kalam", color: "#B5482E", align: "right" });
  p.wash(ellPts(262, 1440, 17, 17, 12), "#C8472F", { alpha: .95 }); p.ring(262, 1440, 26, 26, { w: 3.2 });
  p.text("Triveni Ghat", 262, 1532, { size: 56, font: "Kalam" });
  p.text("shaam ki aarti", 262, 1576, { size: 34, font: "Kalam", color: "#B5482E" });
  p.end();
  p.begin("north", R(1.4, .7), B); p.stroke([[980, 560], [980, 490]], { w: 3.4, smooth: false }); p.stroke([[966, 512], [980, 488], [994, 512]], { w: 3.4, smooth: false }); p.text("N", 980, 474, { size: 34, font: "Kalam" }); p.end();
  p.begin("note", R(2.6, .8), { t }); p.text("naksha sanketik hai, naap se nahi", 742, 1440, { size: 27, font: "Kalam", color: "#8A7456", rot: -.05 }); p.end();
  // the route: red dashes that run ahead of a tiny auto
  const k = full ? 1 : eio((t - 2.7) / 2.5), S = k * LEN[LEN.length - 1];
  if (k > 0) {
    ctx.save(); ctx.strokeStyle = "#C8472F"; ctx.lineWidth = 7; ctx.lineCap = "round";
    for (let s = 0; s < S - 4; s += 34) { const a = at(s), b = at(Math.min(S, s + 18)); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const [ax, ay] = at(S * .93), bob = full ? 0 : Math.sin(t * 12) * 1.6 * (k < 1 ? 1 : 0);
    ctx.translate(ax + 34, ay - 14 + bob); ctx.scale(-1, 1);   // the auto faces down-river (to the left)
    ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-30, -62); ctx.lineTo(12, -64); ctx.lineTo(26, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2F7D4F"; ctx.fillRect(-36, -32, 70, 24); ctx.fillStyle = "#F3EBDA"; ctx.fillRect(-20, -56, 26, 20);
    ctx.strokeStyle = "#1E1612"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-34, -30); ctx.lineTo(-30, -62); ctx.lineTo(12, -64); ctx.lineTo(26, -30); ctx.lineTo(34, -30); ctx.lineTo(34, -8); ctx.lineTo(-36, -8); ctx.lineTo(-36, -32); ctx.stroke();
    ctx.fillStyle = "#1E1612"; for (const wx of [-20, 20]) { ctx.beginPath(); ctx.arc(wx, -5, 9, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  // the aarti flame lights up when the auto arrives
  const fo = full ? 1 : rv(t, 4.9, .6);
  if (fo > 0) { const fx = 262, fy = 1392, fl = 1 + .15 * Math.sin(t * 13) + .08 * Math.sin(t * 23); ctx.save(); ctx.globalAlpha = fo;
    const g = ctx.createRadialGradient(fx, fy - 20, 3, fx, fy - 20, 110); g.addColorStop(0, "rgba(255,226,150,.8)"); g.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = g; ctx.fillRect(fx - 120, fy - 140, 240, 240);
    for (const [dx, s, col] of [[-14, 1, "#F08A24"], [14, 1, "#F08A24"], [0, 1.5, "#FFD76A"]]) { const hh = 30 * s * fl, sw = Math.sin(t * 9 + dx) * 4; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(fx + dx, fy); ctx.quadraticCurveTo(fx + dx - 9 * s, fy - hh * .45, fx + dx + sw, fy - hh); ctx.quadraticCurveTo(fx + dx + 9 * s, fy - hh * .45, fx + dx, fy); ctx.fill(); }
    ctx.restore(); }
}

const FROM = Number(process.env.WC_FROM || 0), LENS = Number(process.env.WC_LEN || DUR), OFF = Math.round(FROM * FPS), REN = process.argv[2] === "render";
run({
  name: process.env.WC_FROM ? `map_page_${String(FROM).padStart(2, "0")}` : "map_page", W, H, fps: FPS, dur: REN ? LENS : DUR, out: path.join(process.cwd(), "out/ride"), sheetScale: .28,
  setup(ctx) { const pen = new Pen(ctx); page(pen, 0, true); return { pen, paper: fibrePaper(W, H), finish: filmFinish(W, H, { grain: .1 }) }; },
  frame(ctx, t, i, S) { const k = REN ? OFF : 0; ctx.drawImage(S.paper, 0, 0); page(S.pen, t + k / FPS, false); S.finish(ctx, i + k); },
});
