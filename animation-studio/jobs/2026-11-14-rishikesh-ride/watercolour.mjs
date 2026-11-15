// Rishikesh auto ride, HAND-DRAWN WATERCOLOUR sketchbook sample (14 Nov 2026). Silent, 15 s, 1080x1920.
// A travel sketchbook: the page slides sideways as a little auto drives along the road; each place draws
// itself in ink, then the watercolour blooms in: Tapovan -> Ram Jhula -> Triveni Ghat aarti.
//   node jobs/2026-11-14-rishikesh-ride/watercolour.mjs sheet 1,3,5,7,9,11,13,14.5
//   node jobs/2026-11-14-rishikesh-ride/watercolour.mjs render      -> out/ride/watercolour.mp4
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SK = path.join(HERE, "../../vendor/skills/handdrawn");
const LIB = path.join(SK, "lib");
const { GlobalFonts } = await import(path.join(SK, "node_modules/@napi-rs/canvas/index.js"));
GlobalFonts.registerFromPath(path.join(HERE, "../../public/fonts/Kalam-Bold.ttf"), "Kalam");
const { clamp, lerp, ellPts, hash } = await import(path.join(LIB, "core.mjs"));
const { fibrePaper, filmFinish, star4 } = await import(path.join(LIB, "textures.mjs"));
const { Pen } = await import(path.join(LIB, "pen.mjs"));
const { person } = await import(path.join(LIB, "rigs/bean.mjs"));
const { run } = await import(path.join(LIB, "film.mjs"));

const W = 1080, H = 1920, FPS = 24, DUR = 15, ROAD = 1620, PAPER = "#F3EBDA";
const rv = (t, a, d) => clamp((t - a) / d);
const eio = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
// the page slides between the three places; a slow drift keeps it alive while a place is being drawn
const camX = (t) => 1080 * eio((t - 3.7) / 2.0) + 1080 * eio((t - 8.5) / 2.0) + 26 * Math.sin(t / 3.2);
const autoX = (t) => camX(t) + 230 + 470 * eio(t / 14.5);
const roadY = (x) => ROAD + 7 * Math.sin(x / 150) + 4 * Math.sin(x / 61);
const FLAGS = ["#4F86B8", "#F3EBDA", "#C8472F", "#5C9A62", "#E2AE3A"];
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// ridge + a flat bottom (doubled corner points keep the rounded wash from ballooning below the base)
const hill = (pts, base) => { const a = pts[0], b = pts[pts.length - 1]; return [a, ...pts, b, [b[0], base], [b[0] - 4, base], [a[0] + 4, base], [a[0], base]]; };

function tapovan(p, t, full, X) {
  const R = (a, d) => (full ? 1 : rv(t, a, d)), B = { boil: 6, t, jitter: .6 };
  p.begin("t/title", R(0.5, 1.1), { t }); p.text("Tapovan", X + 540, 350, { size: 132, font: "Kalam" }); p.end();
  p.begin("t/sub", R(1.3, .8), { t }); p.text("pahaadon ke neeche, cafe wali gali", X + 540, 420, { size: 44, font: "Kalam", color: "#B5482E" }); p.end();
  p.begin("t/sun", R(0.3, 1.0), B); p.wash(ellPts(X + 800, 610, 78, 78, 20), "#F2B544", { alpha: .85 }); p.ring(X + 800, 610, 80, 80, { w: 3.5 }); p.end();
  p.begin("t/hills", R(0.6, 1.5), B);
  const far = [[0, 800], [110, 680], [250, 735], [420, 590], [600, 720], [760, 640], [930, 750], [1080, 720]].map(([x, y]) => [X + x, y]);
  p.wash(hill(far, 850), "#A9C8BC", { alpha: .7, round: true, ox: X + 420, oy: 700 });
  p.stroke(far, { w: 4 });
  const near = [[0, 860], [190, 775], [380, 840], [560, 770], [800, 850], [1080, 800]].map(([x, y]) => [X + x, y]);
  p.wash(hill(near, 905), "#7FAE8E", { alpha: .6, round: true, ox: X + 560, oy: 820 });
  p.stroke(near, { w: 4.5 });
  for (let i = 0; i < 7; i++) p.stroke([[X + 120 + i * 130, 890 + (i % 2) * 18], [X + 150 + i * 130, 870 + (i % 2) * 18], [X + 180 + i * 130, 892 + (i % 2) * 18]], { w: 2.4, wt: .2 });
  p.end();
  p.begin("t/ground", R(1.2, .8), B); p.stroke([[X + 40, 1232], [X + 400, 1226], [X + 760, 1236], [X + 1050, 1230]], { w: 5 }); p.end();
  // chai stall
  p.begin("t/chai", R(1.5, 1.1), B);
  p.wash(rect(X + 80, 1060, X + 240, 1230), "#E8C27A", { alpha: .8 }); p.box(X + 80, 1060, 160, 170, { w: 4 });
  p.wash([[X + 60, 1060], [X + 260, 1060], [X + 240, 1010], [X + 84, 1010]], "#C8472F", { alpha: .8 }); p.poly([[X + 60, 1060], [X + 260, 1060], [X + 240, 1010], [X + 84, 1010]], { w: 4 });
  p.text("chai", X + 160, 1050, { size: 40, font: "Kalam", color: "#FFF6E0" });
  p.wash(rect(X + 110, 1120, X + 210, 1170), "#6B4A33", { alpha: .8 });
  p.end();
  // cafe, two floors, balcony
  p.begin("t/cafe", R(1.9, 1.5), B);
  p.wash(rect(X + 300, 900, X + 640, 1230), "#DE9A6A", { alpha: .8 }); p.box(X + 300, 900, 340, 330, { w: 5 });
  p.stroke([[X + 284, 898], [X + 656, 896]], { w: 7, smooth: false });
  p.stroke([[X + 290, 1052], [X + 650, 1050]], { w: 5, smooth: false }); p.stroke([[X + 290, 1012], [X + 650, 1010]], { w: 3, smooth: false });
  for (let i = 0; i < 13; i++) p.stroke([[X + 302 + i * 28, 1012], [X + 302 + i * 28, 1050]], { w: 2, wt: .12, smooth: false });
  p.wash(rect(X + 335, 925, X + 420, 1000), "#F6D277", { alpha: .9 }); p.box(X + 335, 925, 85, 75, { w: 3 });
  p.wash(rect(X + 520, 925, X + 605, 1000), "#F6D277", { alpha: .9 }); p.box(X + 520, 925, 85, 75, { w: 3 });
  p.wash([[X + 290, 1085], [X + 650, 1085], [X + 672, 1130], [X + 268, 1130]], "#3F7F8C", { alpha: .85 }); p.poly([[X + 290, 1085], [X + 650, 1085], [X + 672, 1130], [X + 268, 1130]], { w: 4 });
  p.text("cafe · yoga", X + 470, 1122, { size: 38, font: "Kalam", color: "#FFF6E0" });
  p.wash(rect(X + 430, 1140, X + 510, 1230), "#6B4A33", { alpha: .85 }); p.box(X + 430, 1140, 80, 90, { w: 3.5 });
  p.end();
  p.begin("t/tree", R(2.5, 1.2), B);
  p.stroke([[X + 860, 1232], [X + 866, 1090], [X + 852, 960]], { w: 12, taper: .4 }); p.stroke([[X + 862, 1060], [X + 910, 980]], { w: 6 });
  p.wash(ellPts(X + 850, 900, 120, 96, 22), "#6FA45A", { alpha: .8 }); p.wash(ellPts(X + 940, 960, 74, 64, 18), "#8DB872", { alpha: .75 });
  p.ring(X + 850, 900, 122, 98, { w: 4 }); p.ring(X + 940, 960, 76, 66, { w: 3.2 });
  p.end();
  // prayer flags from the cafe roof to the tree
  p.begin("t/flags", R(3.0, 1.0), B);
  const sag = (u) => [X + 640 + u * 180, 900 + Math.sin(u * Math.PI) * 46 + u * 20];
  p.stroke(Array.from({ length: 9 }, (_, i) => sag(i / 8)), { w: 2.4 });
  for (let i = 0; i < 6; i++) { const [fx, fy] = sag((i + .6) / 6.6), sw = full ? 0 : Math.sin(t * 3 + i) * 4; p.wash([[fx - 11, fy + 2], [fx + 11, fy + 2], [fx + 11 + sw, fy + 32], [fx - 11 + sw, fy + 32]], FLAGS[i % 5] === PAPER ? "#DDD3BC" : FLAGS[i % 5], { alpha: .9, wt: .3 }); }
  p.end();
  p.begin("t/folk", R(3.1, .9), B);
  person(p, X + 720, 1232, .5, { shirt: "#EFE3C4", skin: "#C68A5A", look: 4, arms: [14, 20] }, t);
  person(p, X + 262, 1232, .46, { shirt: "#E0782F", skin: "#B97B4E", arms: [12, 12], flip: true }, t);
  p.end();
}

function ramJhula(p, t, full, X) {
  const R = (a, d) => (full ? 1 : rv(t, a, d)), B = { boil: 6, t, jitter: .6 };
  p.begin("r/title", R(5.0, 1.1), { t }); p.text("Ram Jhula", X + 540, 350, { size: 132, font: "Kalam" }); p.end();
  p.begin("r/sub", R(5.8, .8), { t }); p.text("Ganga ke upar jhoolta pul", X + 540, 420, { size: 44, font: "Kalam", color: "#B5482E" }); p.end();
  p.begin("r/hills", R(4.7, 1.5), B);
  const mid = [[280, 800], [430, 660], [560, 620], [700, 720], [820, 790]].map(([x, y]) => [X + x, y]);
  p.wash(hill(mid, 1040), "#BDD3CB", { alpha: .6, round: true });
  p.stroke(mid, { w: 3 });
  const lh = [[10, 720], [110, 570], [250, 650], [370, 820], [455, 1040]].map(([x, y]) => [X + x, y]);
  p.wash([...lh, [X + 450, 1040], [X + 14, 1040], [X + 10, 1040]], "#8FB59E", { alpha: .78, round: true, ox: X + 100, oy: 800 }); p.stroke(lh, { w: 4.5 });
  const rh = [[1070, 680], [985, 545], [850, 660], [730, 830], [640, 1040]].map(([x, y]) => [X + x, y]);
  p.wash([...rh, [X + 645, 1040], [X + 1066, 1040], [X + 1070, 1040]], "#7FAE8E", { alpha: .78, round: true, ox: X + 980, oy: 800 }); p.stroke(rh, { w: 4.5 });
  p.end();
  p.begin("r/river", R(5.2, 1.3), B);
  p.wash(rect(X + 6, 1040, X + 1074, 1250), "#7EC8C4", { alpha: .78, ox: X + 540, oy: 1140 });
  for (let i = 0; i < 12; i++) { const x = X + 60 + hash(i * 3.3) * 940, y = 1070 + hash(i * 7.7) * 160; p.stroke([[x, y], [x + 30 + hash(i) * 40, y - 2]], { w: 2.2, wt: .15, color: "#3F8F96" }); }
  p.stroke([[X + 6, 1250], [X + 300, 1244], [X + 760, 1254], [X + 1074, 1248]], { w: 5 });
  p.end();
  // the bridge: towers, deck, main cable, hangers
  const TL = X + 230, TR = X + 850, DECK = 1000, TOP = 745;
  p.begin("r/bridge", R(5.9, 2.0), B);
  for (const tx of [TL, TR]) {
    p.stroke([[tx - 18, DECK + 60], [tx - 10, TOP]], { w: 6, smooth: false }); p.stroke([[tx + 18, DECK + 60], [tx + 10, TOP]], { w: 6, smooth: false });
    p.stroke([[tx - 15, TOP + 6], [tx + 15, TOP + 6]], { w: 5, smooth: false }); p.stroke([[tx - 16, TOP + 90], [tx + 16, TOP + 90]], { w: 3.5, smooth: false }); p.stroke([[tx - 17, TOP + 170], [tx + 17, TOP + 170]], { w: 3.5, smooth: false });
  }
  p.stroke([[X + 40, DECK], [X + 1040, DECK - 2]], { w: 6, smooth: false }); p.stroke([[X + 40, DECK - 26], [X + 1040, DECK - 28]], { w: 2.6, smooth: false });
  const cab = (u) => [lerp(TL, TR, u), TOP + (DECK - 34 - TOP) * (1 - (2 * u - 1) ** 2)];
  p.stroke(Array.from({ length: 21 }, (_, i) => cab(i / 20)), { w: 4.2, taper: .2 });
  p.stroke([[TL, TOP], [X + 40, DECK - 4]], { w: 3.6, smooth: false }); p.stroke([[TR, TOP], [X + 1040, DECK - 4]], { w: 3.6, smooth: false });
  for (let i = 1; i < 20; i++) { const [hx, hy] = cab(i / 20); p.stroke([[hx, hy], [hx, DECK - 2]], { w: 1.8, wt: .12, smooth: false }); }
  p.end();
  p.begin("r/flags", R(7.4, .6), B);
  for (const tx of [TL, TR]) { const sw = full ? 0 : Math.sin(t * 4 + tx) * 5; p.stroke([[tx, TOP], [tx, TOP - 56]], { w: 3, smooth: false }); p.wash([[tx + 2, TOP - 56], [tx + 44 + sw, TOP - 44], [tx + 2, TOP - 30]], "#E0782F", { alpha: .95 }); }
  p.end();
  // a small temple on the right bank
  p.begin("r/temple", R(7.0, 1.0), B);
  const sx = X + 960, sh = [[sx - 44, 1000], [sx - 44, 930], [sx - 38, 860], [sx, 800], [sx + 38, 860], [sx + 44, 930], [sx + 44, 1000]];
  p.wash(sh, "#EBD9B0", { alpha: .9, round: true }); p.stroke(sh, { w: 4 }); p.stroke([[sx, 800], [sx, 762]], { w: 3, smooth: false });
  p.wash([[sx + 2, 762], [sx + 30, 772], [sx + 2, 784]], "#E0782F", { alpha: .95 });
  p.wash(rect(sx - 14, 950, sx + 14, 1000), "#6B4A33", { alpha: .8 });
  p.end();
  // people crossing: dots that walk
  p.begin("r/people", R(7.6, .8), B);
  for (let i = 0; i < 9; i++) { const dir = i % 2 ? 1 : -1, u = (hash(i * 5.1) + (full ? 0 : dir * t * .012) + 4) % 1, x = lerp(X + 80, X + 1000, u); p.dot(x, DECK - 34, 6, ["#B5482E", "#2F5D7A", "#E0782F", "#1E1612"][i % 4]); p.stroke([[x, DECK - 28], [x, DECK - 6]], { w: 3.4, wt: .1, smooth: false }); }
  p.end();
  // a raft drifting below
  p.begin("r/raft", R(7.8, .8), B);
  const rx = X + 470 - (full ? 0 : (t - 8) * 9), ry = 1160 + (full ? 0 : Math.sin(t * 2) * 3);
  p.wash([[rx - 60, ry], [rx - 50, ry - 22], [rx + 50, ry - 22], [rx + 60, ry], [rx, ry + 10]], "#3F74B8", { alpha: .9, round: true }); p.blob([[rx - 60, ry], [rx - 50, ry - 22], [rx + 50, ry - 22], [rx + 60, ry], [rx, ry + 10]], { w: 3 });
  for (let i = 0; i < 4; i++) p.dot(rx - 33 + i * 22, ry - 32, 7, i % 2 ? "#E0782F" : "#F2C230");
  p.end();
}

const PRIESTS = [300, 540, 780];
function triveni(p, t, full, X) {
  const R = (a, d) => (full ? 1 : rv(t, a, d)), B = { boil: 6, t, jitter: .6 }, ctx = p.ctx;
  p.begin("g/title", R(9.8, 1.1), { t }); p.text("Triveni Ghat", X + 540, 350, { size: 128, font: "Kalam" }); p.end();
  p.begin("g/sub", R(10.6, .8), { t }); p.text("shaam ki Ganga aarti", X + 540, 420, { size: 44, font: "Kalam", color: "#B5482E" }); p.end();
  p.begin("g/sky", R(9.4, 1.6), B);
  p.wash(rect(X + 40, 480, X + 1040, 735), "#5B6AA8", { alpha: .82, ox: X + 540, oy: 560 });
  p.wash(rect(X + 40, 738, X + 1040, 915), "#F2A65A", { alpha: .8, ox: X + 540, oy: 820 });
  const hl = [[40, 895], [220, 800], [400, 860], [600, 780], [820, 870], [1040, 820]].map(([x, y]) => [X + x, y]);
  p.wash(hill(hl, 915), "#56609A", { alpha: .8, round: true }); p.stroke(hl, { w: 3.6 });
  p.end();
  p.begin("g/river", R(10.0, 1.3), B);
  p.wash(rect(X + 40, 918, X + 1040, 1170), "#4E5E9C", { alpha: .8, ox: X + 540, oy: 1040 });
  p.end();
  // stars and moon come out
  const so = full ? 1 : rv(t, 10.6, 1.4);
  if (so > 0) { ctx.save(); for (let i = 0; i < 16; i++) { ctx.globalAlpha = so * (.55 + .45 * Math.sin(t * 2.2 + i * 1.9)); star4(ctx, X + 90 + hash(i * 4.1) * 900, 500 + hash(i * 9.3) * 200, 5 + hash(i) * 6, "#FFF6D8"); }
    ctx.globalAlpha = so; ctx.fillStyle = "#FFF3CF"; ctx.beginPath(); ctx.arc(X + 850, 560, 34, 0, 7); ctx.fill(); ctx.fillStyle = "#6B78B0"; ctx.beginPath(); ctx.arc(X + 866, 552, 31, 0, 7); ctx.fill(); ctx.restore(); }
  // ghat steps
  p.begin("g/steps", R(10.6, 1.0), B);
  p.wash(rect(X + 10, 1170, X + 1070, 1262), "#DCC5A0", { alpha: .85 });
  p.stroke([[X + 40, 1170], [X + 1040, 1168]], { w: 5, smooth: false }); p.stroke([[X + 20, 1214], [X + 1060, 1212]], { w: 4, smooth: false }); p.stroke([[X, 1262], [X + 1080, 1260]], { w: 5, smooth: false });
  p.end();
  // priests on plinths
  p.begin("g/priests", R(11.1, 1.2), B);
  for (const px of PRIESTS) {
    const x = X + px;
    p.wash(rect(x - 46, 1128, x + 46, 1170), "#B9A482", { alpha: .9 }); p.box(x - 46, 1128, 92, 42, { w: 3.4 });
    p.wash([[x - 30, 1128], [x + 30, 1128], [x + 19, 1010], [x - 19, 1010]], "#E0782F", { alpha: .95 }); p.poly([[x - 30, 1128], [x + 30, 1128], [x + 19, 1010], [x - 19, 1010]], { w: 3.6 });
    p.wash([[x - 20, 1016], [x + 20, 1030], [x + 22, 1056], [x - 24, 1044]], "#F2C230", { alpha: .9 });
    p.wash(ellPts(x, 986, 21, 23, 14), "#C68A5A", { alpha: .95 }); p.ring(x, 986, 22, 24, { w: 3.2 });
  }
  p.end();
  // lamps: the flames are alive (drawn every frame), circling slowly
  const lo = full ? 1 : rv(t, 12.0, .9);
  if (lo > 0) for (const [k, px] of PRIESTS.entries()) {
    const a = t * 2.0 + k * .3, lx = X + px + 56 + Math.cos(a) * 30, ly = 1052 + Math.sin(a) * 26, fl = 1 + .14 * Math.sin(t * 13 + k * 4) + .08 * Math.sin(t * 23 + k);
    ctx.save(); ctx.globalAlpha = lo;
    const g = ctx.createRadialGradient(lx, ly - 22, 4, lx, ly - 22, 150); g.addColorStop(0, "rgba(255,236,170,.75)"); g.addColorStop(.35, "rgba(255,190,90,.3)"); g.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = g; ctx.fillRect(lx - 160, ly - 180, 320, 320);
    ctx.strokeStyle = "#1E1612"; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X + px + 20, 1060); ctx.lineTo(lx - 8, ly + 12); ctx.stroke();
    ctx.fillStyle = "#8A5A22"; ctx.beginPath(); ctx.moveTo(lx - 24, ly); ctx.lineTo(lx + 24, ly); ctx.lineTo(lx + 14, ly + 14); ctx.lineTo(lx - 14, ly + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [dx, s, col] of [[-15, 1, "#F08A24"], [15, 1, "#F08A24"], [0, 1.5, "#FFD76A"]]) { const hgt = 30 * s * fl, sw = Math.sin(t * 9 + dx + k) * 4; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(lx + dx, ly - 1); ctx.quadraticCurveTo(lx + dx - 9 * s, ly - hgt * .45, lx + dx + sw, ly - hgt); ctx.quadraticCurveTo(lx + dx + 9 * s, ly - hgt * .45, lx + dx, ly - 1); ctx.fill(); }
    ctx.restore();
  }
  // lamp light on the water + floating diyas
  if (lo > 0) { ctx.save();
    for (let i = 0; i < 26; i++) { ctx.globalAlpha = lo * (.25 + .45 * Math.abs(Math.sin(t * 2.4 + i * 1.7))); ctx.fillStyle = "#FFC56B"; const x = X + 120 + hash(i * 2.9) * 840, y = 935 + hash(i * 6.1) * 215; ctx.fillRect(x, y, 16 + hash(i) * 46, 3.2); }
    for (let i = 0; i < 8; i++) { const x = X + 1010 - ((hash(i * 3.7) * 940 + t * (9 + hash(i) * 8)) % 940), y = 960 + hash(i * 8.3) * 180 + Math.sin(t * 2 + i) * 2.5; ctx.globalAlpha = lo;
      const g = ctx.createRadialGradient(x, y - 6, 1, x, y - 6, 30); g.addColorStop(0, "rgba(255,240,180,.95)"); g.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = g; ctx.fillRect(x - 32, y - 38, 64, 64);
      ctx.fillStyle = "#3E6B3A"; ctx.beginPath(); ctx.ellipse(x, y, 13, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#FFE08A"; ctx.beginPath(); ctx.ellipse(x, y - 8, 3, 6 + Math.sin(t * 14 + i), 0, 0, 7); ctx.fill(); }
    ctx.restore(); }
  // the crowd from behind
  p.begin("g/crowd", R(11.6, 1.2), B);
  const CC = ["#5A4636", "#7A3B2E", "#3F5C74", "#8A6A3C", "#4F6B4A"];
  for (let i = 0; i < 11; i++) { const x = X + 60 + i * 97 + hash(i * 2.3) * 30, y = 1300 + (i % 2) * 26, bob = full ? 0 : Math.sin(t * 1.6 + i) * 1.5;
    p.wash([[x - 40, y + 70], [x - 34, y + 22], [x, y + 8], [x + 34, y + 22], [x + 40, y + 70]], CC[i % 5], { alpha: .9, round: true, wt: .4 });
    p.wash(ellPts(x, y - 14 + bob, 24, 26, 14), i % 3 ? "#2A1E18" : "#E9E2D0", { alpha: .92, wt: .3 }); p.ring(x, y - 14 + bob, 25, 27, { w: 2.8, wt: .3 }); }
  p.end();
}

function road(p, t, full) {
  const lim = full ? 3500 : autoX(t) + 520, pts = [];
  for (let x = -120; x <= Math.min(3500, lim); x += 60) pts.push([x, roadY(x)]);
  if (pts.length < 2) return;
  p.begin("road", 1, { boil: 6, t, jitter: .5 }); p.stroke(pts, { w: 5.5, taper: .25, jit: 1 });
  for (let x = 40; x < lim - 80; x += 190) { const y = roadY(x) + 26 + hash(x) * 20; p.stroke([[x, y], [x + 46, y - 1]], { w: 2.6, wt: .1, color: "#8A7456" }); }
  for (let x = 110; x < lim - 60; x += 340) { const y = roadY(x) - 2; p.stroke([[x, y], [x - 6, y - 22]], { w: 2.4, wt: .1, color: "#5C8A4E" }); p.stroke([[x + 6, y], [x + 10, y - 28]], { w: 2.4, wt: .1, color: "#5C8A4E" }); p.stroke([[x + 12, y], [x + 22, y - 18]], { w: 2.4, wt: .1, color: "#5C8A4E" }); }
  p.end();
}

function auto(p, t, full) {
  const ctx = p.ctx, x = full ? 300 : autoX(t), y = roadY(x) - 2 + (full ? 0 : Math.sin(t * 11) * 1.8), sp = full ? 0 : (autoX(t + .05) - autoX(t - .05)) / .1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(full ? 0 : Math.sin(t * 5.5) * .008); ctx.scale(1.0, 1.0);
  // exhaust puffs
  if (!full) for (let i = 0; i < 4; i++) { const u = ((t * 1.4 + i / 4) % 1); ctx.globalAlpha = (1 - u) * .5; ctx.strokeStyle = "#8A7456"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(-150 - u * 90, -30 - u * 34 + Math.sin(i * 3) * 6, 8 + u * 16, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
  p.begin("auto", 1, { boil: 8, t, jitter: .7 });
  p.wash([[-132, -118], [-118, -214], [38, -226], [74, -118]], "#F2C230", { alpha: .95, round: false });
  p.wash([[-134, -40], [-134, -120], [62, -120], [118, -74], [130, -40]], "#2F7D4F", { alpha: .92 });
  ctx.fillStyle = PAPER; ctx.fillRect(-70, -196, 96, 70);
  p.wash(ellPts(-24, -162, 15, 17, 12), "#C68A5A", { alpha: .95 }); p.wash([[-46, -126], [-40, -146], [-8, -146], [-2, -126]], "#B5482E", { alpha: .9 });
  p.wash(ellPts(52, -160, 14, 16, 12), "#B97B4E", { alpha: .95 });
  p.stroke([[-132, -118], [-118, -214], [38, -226], [112, -118]], { w: 4.6, smooth: false });
  p.stroke([[-134, -40], [-134, -120], [62, -120]], { w: 4.6, smooth: false }); p.stroke([[112, -118], [132, -74], [130, -40], [-134, -40]], { w: 4.6, smooth: false });
  p.box(-70, -196, 96, 70, { w: 3, over: 4 });
  p.stroke([[52, -144], [56, -120]], { w: 4 }); p.stroke([[66, -150], [92, -128]], { w: 3 });
  p.dot(126, -84, 8, "#F6D277");
  p.text("RISHIKESH", -36, -66, { size: 24, font: "Kalam", color: "#F3EBDA" });
  p.end();
  for (const [wx, r] of [[-82, 27], [92, 25]]) {
    ctx.fillStyle = "#2A221D"; ctx.beginPath(); ctx.arc(wx, -r + 2, r, 0, 7); ctx.fill(); ctx.fillStyle = "#CFC4AE"; ctx.beginPath(); ctx.arc(wx, -r + 2, r * .42, 0, 7); ctx.fill();
    ctx.strokeStyle = "#2A221D"; ctx.lineWidth = 3; const a = (full ? 0 : x / r); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(wx, -r + 2); ctx.lineTo(wx + Math.cos(a + k * 2.094) * r * .8, -r + 2 + Math.sin(a + k * 2.094) * r * .8); ctx.stroke(); }
  }
  // speed lines when moving fast
  if (sp > 120) { ctx.globalAlpha = clamp((sp - 120) / 300) * .6; ctx.strokeStyle = "#1E1612"; ctx.lineWidth = 3; ctx.lineCap = "round"; for (let i = 0; i < 4; i++) { const yy = -70 - i * 38, o = (t * 300 + i * 70) % 90; ctx.beginPath(); ctx.moveTo(-190 - o, yy); ctx.lineTo(-250 - o, yy); ctx.stroke(); } }
  ctx.restore();
}

function header(p, t, full) {
  p.begin("hdr", full ? 1 : rv(t, 0.2, 1.0), { t }); p.text("Rishikesh · auto ki sawari", 540, 196, { size: 54, font: "Kalam", color: "#5A4636" }); p.stroke([[250, 216], [540, 222], [830, 214]], { w: 3, color: "#B5482E" }); p.end();
}

function all(p, t, full) {
  const ctx = p.ctx, cx = full ? 0 : camX(t);
  header(p, t, full);
  ctx.save(); ctx.translate(-cx, 0);
  for (const [fn, X] of [[tapovan, 0], [ramJhula, 1080], [triveni, 2160]]) if (full || (X - cx < W + 80 && X - cx > -W - 80)) fn(p, t, full, X);
  road(p, t, full); auto(p, t, full);
  ctx.restore();
}

// The pen leaks native canvas memory over a long render (a full 15 s run was killed at ~11 s on this 15 GB laptop),
// so `render` is done in short chunks: WC_FROM / WC_LEN (seconds) render one piece as watercolour_<from>.mp4.
const FROM = Number(process.env.WC_FROM || 0), LEN = Number(process.env.WC_LEN || DUR), OFF = Math.round(FROM * FPS);
run({
  name: process.env.WC_FROM ? `watercolour_${String(FROM).padStart(2, "0")}` : "watercolour", W, H, fps: FPS, dur: process.argv[2] === "render" ? LEN : DUR, out: path.join(process.cwd(), "out/ride"), sheetScale: .28,
  setup(ctx) { const pen = new Pen(ctx); all(pen, 0, true); return { pen, paper: fibrePaper(W, H), finish: filmFinish(W, H, { grain: .1 }) }; },
  frame(ctx, t, i, S) { const k = process.argv[2] === "render" ? OFF : 0; ctx.drawImage(S.paper, 0, 0); all(S.pen, t + k / FPS, false); S.finish(ctx, i + k); },
});
