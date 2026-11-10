import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Bone, Puppet, act, lag, sway, wave} from '../../puppet/Puppet';
import {MeshImg, bendPoint, Joint, Warp} from '../../puppet/Mesh';
import {Fire, Fireflies, Layer, Mist, Stars, nidraWide, FIRE} from './PuppetTest';
import ST from '../../../public/puppet/urmila/st_rig.json';

// Style test (7 Nov): the same 7 s wide beat (Urmila 19.8-26.8 s: Nidra Devi appears, Lakshman looks up, lays the
// bow down, namaste) in four looks, so the user can compare body movement:
//   V1 painted bend-rig: one-piece limbs bent by a mesh (no seams) + acting curves + pose swap for the namaste
//   V2 AniDoc: painted full keyframes, camera reveal, mesh flutter on hair/veils, breath, living light
//   V3 flat cut-out: simple shapes, round joints (Sita Sings the Blues / OverSimplified family)
//   V4 shadow puppet: translucent leather puppets on a lamp-lit screen (tholu bommalata)
// 1080x1920, 30 fps, 210 frames, narration span.wav (first 7 s).

export const FPS = 30;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
export const k = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, {...cl, easing: io});
type R = Record<string, {src: string; w: number; h: number}>;
const B = (ST as Record<string, R>).lk_bend;
const P = (n: string) => ({src: B[n].src, w: B[n].w, h: B[n].h});

// ---------------------------------------------------------------- V1: painted bend-rig
export const POSES = [
  {src: 'puppet/urmila/full/poses/p01.png', x: 22, y: 84, w: 424, h: 854},
  {src: 'puppet/urmila/full/poses/p02.png', x: 14, y: 170, w: 526, h: 766},
  {src: 'puppet/urmila/full/poses/p03.png', x: -40, y: 178, w: 572, h: 774},
];
// Pose drawn whole, gently alive: breathing + a slow nod via a mesh warp around the chest / head.
// bow: pose 1 only, degrees the forearm + bow tip forward about the fist (a local mesh bend, the body stays put).
// nod: head bends forward (degrees) about the neck.
export const PoseImg: React.FC<{i: number; t: number; opacity: number; blur?: number; dx?: number; bow?: number; nod?: number}> = ({i, t, opacity, blur = 0, dx = 0, bow = 0, nod = 0}) => {
  const p = POSES[i];
  const br = wave(t, 1, 3.4);
  const ss = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const rotAbout = (x: number, y: number, cx: number, cy: number, deg: number): [number, number] => {
    const a = (deg * Math.PI) / 180, rx = x - cx, ry = y - cy;
    return [cx + rx * Math.cos(a) - ry * Math.sin(a) - x, cy + rx * Math.sin(a) + ry * Math.cos(a) - y];
  };
  const warp: Warp = (x, y) => {
    const Y = y + p.y; // pose-1 space
    const chest = Math.max(0, 1 - Math.abs(Y - 430) / 260);
    const head = Math.max(0, Math.min(1, (330 - Y) / 140));
    let ox = head * (sway('pn' + i, t, 3, 0.4)), oy = -br * 3 * chest + head * (wave(t, 2, 4.2) - br * 3);
    if (i === 0 && bow) { // fist (385,330); everything right of x≈330 (forearm, bow, string) swings with it
      const [bx, by] = rotAbout(x, y, 385, 330, bow * ss(324, 336, x) * (1 - ss(420, 560, y))); // string moves with the bow; the lower limb stays (no fold over the robe)
      ox += bx; oy += by;
    }
    if (i === 0 && nod) { // neck (225,265); the head and bun above it tilt down
      const [hx, hy] = rotAbout(x, y, 225, 265, nod * (1 - ss(235, 290, y)) * ss(118, 150, x) * (1 - ss(300, 330, x))); // not the quiver or the bow
      ox += hx; oy += hy;
    }
    return [ox, oy];
  };
  return (
    <div style={{position: 'absolute', left: p.x + dx, top: p.y, width: p.w, height: p.h, opacity, filter: blur ? `blur(${blur}px)` : undefined}}>
      <MeshImg src={p.src} w={p.w} h={p.h} warp={warp} cols={18} rows={30} />
    </div>
  );
};

// Arm: one picture shoulder→fingers, bent by three joints. Returns the bone + where its hand is (for props).
const arm = (name: 'arm_near' | 'arm_far', at: [number, number], sh: number, el: number, wr: number, z: number, extra?: Bone[]): Bone => {
  const J: Joint[] = name === 'arm_far'
    ? [{at: [56, 60], rot: sh, blend: 34}, {at: [60, 215], rot: el, blend: 30}, {at: [62, 395], rot: wr, blend: 16}]
    : [{at: [62, 60], rot: sh, blend: 34}, {at: [60, 225], rot: el, blend: 30}, {at: [75, 405], rot: wr, blend: 16}];
  return {part: P(name), anchor: J[0].at, at, z, mesh: {joints: J, cols: 6, rows: 28},
    children: (extra ?? []).map((c) => c)};
};

const lakshmanBend = (t: number): Bone => {
  const br = wave(t, 1, 3.6);
  // acting beats (s): 2.1 sees Nidra (lean back, look up, near hand lifts), 4.3 lowers the bow
  const look = act(t, 2.05, 2.75, 0, 1, 0.12, 0.12);
  const lower = act(t, 4.3, 5.1, 0, 1, 0.1, 0.06);
  const lean = act(t, 2.0, 2.6, 0, 1, 0.2, 0.15);
  const torsoRot = -1.5 * lean + br * 0.5;
  // far arm (holds the bow): elbow forward, then the bow goes down to the ground
  const fSh = -14 + 22 * lower + sway('fs', t, 1.5);
  const fEl = act(t - 0.06, 4.3, 5.1, 0, 1) * 55 - 72 + sway('fe', t, 2); // follow-through: elbow 60 ms after shoulder
  const fWr = 8 - 10 * look;
  const farJ: Joint[] = [{at: [56, 60], rot: fSh}, {at: [60, 215], rot: fEl}, {at: [62, 395], rot: fWr}];
  const fist = bendPoint(70, 428, farJ);
  const bowRot = -4 + lower * 62 + sway('bw', t, 1.5);
  // near arm (open hand): rests on the knee, lifts a little in surprise
  const nSh = -6 - 12 * look + wave(t, 1.2, 3.6, 0.3);
  const nEl = -14 - 34 * look + wave(t, 2, 3.6, 0.5);
  const nWr = -6 - 18 * act(t - 0.1, 2.05, 2.75, 0, 1);
  return {
    part: P('legs'), anchor: [300, 20], at: [0, 0],
    children: [{
      part: P('torso'), anchor: [190, 470], at: [300, 60], rot: torsoRot,
      mesh: {warp: (x, y) => {
        const chest = Math.max(0, Math.min(1, (400 - y) / 300));
        return [(x - 180) * br * 0.006 * chest, -br * 4 * chest];
      }, cols: 14, rows: 22},
      children: [
        {part: P('head'), anchor: [162, 318], at: [150, 158], z: 1, rot: -11 * look + wave(t, 1, 5) + sway('lh', t, 1.5) + lower * 6,
          children: [{part: P('hair'), anchor: [57, 15], at: [55, 120], z: -1, rot: sway('hr', t, 8, 0.5) + wave(t, 4, 3.1)}]},
        {...arm('arm_far', [295, 205], fSh, fEl, fWr, -1), children: [
          {part: P('bow'), anchor: [52, 440], at: fist, z: 1, rot: bowRot},
        ]},
        arm('arm_near', [80, 195], nSh, nEl, nWr, 1),
      ],
    }],
  };
};

export const RIG = {x: 420, y: 1290, s: 0.6};
const LakshmanBendShot: React.FC<{t: number}> = ({t}) => {
  // pose swap: rig until 5.15 s, smear-dissolve to pose 2 (bow going down), then pose 3 namaste at 5.8 s
  const swap1 = k(t, [5.1, 5.22], [0, 1]);
  const swap2 = k(t, [5.75, 5.9], [0, 1]);
  // pose space: front foot (205, 905) sits on the rig's front foot
  const foot = [RIG.x + (410 - 300) * RIG.s, RIG.y + (480 - 20) * RIG.s];
  const ps = 1.43 * RIG.s;
  const smear = (a: number) => Math.sin(a * Math.PI) * 6;
  const grade = `brightness(0.74) saturate(0.85) hue-rotate(-6deg) drop-shadow(10px 4px 14px rgba(255,140,50,${0.22 + 0.08 * noise2D('rim', t * 5, 0)}))`;
  return (
    <>
      <div style={{position: 'absolute', left: foot[0] - 230, top: foot[1] - 30, width: 460, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)'}} />
      {swap1 < 1 && (
        <Puppet root={lakshmanBend(t)} x={RIG.x} y={RIG.y} scale={RIG.s} style={{opacity: 1 - swap1, filter: grade + (swap1 > 0 ? ` blur(${smear(swap1)}px)` : '')}} />
      )}
      {swap1 > 0 && (
        <div style={{position: 'absolute', left: foot[0] - 205 * ps, top: foot[1] - 905 * ps, width: 0, height: 0, transform: `scale(${ps})`, transformOrigin: '0 0', filter: grade}}>
          {swap2 < 1 && <PoseImg i={1} t={t} opacity={swap1 * (1 - swap2)} blur={smear(swap1) + smear(swap2)} />}
          {swap2 > 0 && <PoseImg i={2} t={t} opacity={swap2} blur={smear(swap2)} />}
        </div>
      )}
    </>
  );
};

export const StylePaintedBend: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const appear = k(t, [2.0, 3.6], [0, 1]);
  const cam = k(t, [0, 7], [1, 1.07]);
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 60%'}}>
        <Layer src="bg3_clearing.png" t={t} depth={1} />
        <Mist t={t} y={1000} o={0.32} />
        <Fire t={t} x={FIRE[0]} y={FIRE[1]} s={0.55} />
        <Stars t={t} cx={760} cy={720} r={interpolate(appear, [0, 1], [420, 260])} n={70} o={interpolate(t, [1.8, 2.4, 6, 7], [0, 1, 1, 0.6], cl)} seed="form" swirl={0.6} />
        <div style={{position: 'absolute', left: 500, top: 380, width: 520, height: 820, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.35), rgba(150,180,255,0) 70%)', opacity: appear, mixBlendMode: 'screen'}} />
        <Puppet root={nidraWide(t)} x={760} y={k(t, [2.0, 4.0], [330, 420]) + wave(t, 10, 4)} scale={0.62} style={{opacity: appear * 0.95, filter: `brightness(0.9) drop-shadow(0 0 ${20 * appear}px rgba(160,190,255,0.8)) blur(${(1 - appear) * 6}px)`}} />
        <LakshmanBendShot t={t} />
        <Fireflies t={t} />
        <Layer src="bg4_ferns.png" t={t} depth={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45))'}} />
      <Audio src={staticFile('puppet/urmila/span.wav')} endAt={210} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- V3: flat cut-out
import FR from '../../../public/puppet/urmila/st_frig.json';
import NR from '../../../public/puppet/urmila/st_nrig.json';
const FL = (FR as Record<string, R>).lk_flat, FN = (NR as Record<string, R>).nd_flat;
const PF = (r: R, n: string) => ({src: r[n].src, w: r[n].w, h: r[n].h});
const tp = (r: R, n: string) => (r[n] as unknown as {top: [number, number]}).top;

const lakshmanFlat = (t: number): Bone => {
  const br = wave(t, 1, 3.4);
  const look = act(t, 2.05, 2.6, 0, 1, 0.15, 0.15);
  const lower = act(t, 4.3, 5.0, 0, 1, 0.12, 0.08);
  const nam = act(t, 5.25, 6.05, 0, 1, 0.1, 0.06);
  const join = t >= 5.95 ? 1 : 0; // cut-out swap: two hands → namaste piece on one frame (classic cut-out trick)
  const held = t < 5.0;
  // near arm (front): rests forward → rises to the chest
  const nSh = -18 - 10 * look + wave(t, 2, 3.4, 0.2) + nam * -38;
  const nEl = -30 - 20 * look + lag((x) => act(x, 5.25, 6.05, 0, 1), t, 0.07) * -95;
  const nHd = 70 - 30 * look;
  // far arm (behind): holds the bow forward, lowers it to the ground, then rises too
  const fSh = -24 + lower * -22 + nam * 30 + wave(t, 1.5, 3.4);
  const fEl = -50 + lower * 40 + lag((x) => act(x, 5.25, 6.05, 0, 1), t, 0.07) * -95;
  return {
    part: PF(FL, 'legs'), anchor: [212, 40], at: [0, 0],
    children: [{
      part: PF(FL, 'torso'), anchor: [197, 542], at: [212, 40], rot: br * 0.8 - 3 * look + nam * 6, scale: 1 + br * 0.006,
      children: [
        {part: PF(FL, 'uarm_b'), anchor: [58, 37], at: [175, 172], z: -1, rot: fSh, children: [
          {part: PF(FL, 'farm_b'), anchor: [70, 33], at: [84, 231], rot: fEl, children: [
            {part: PF(FL, 'fist'), anchor: [36, 71], at: [36, 227], rot: 80 - fSh - fEl - 80 + (held ? 0 : 0) + 0, opacity: join ? 0 : 1, children: held ? [
              {part: PF(FL, 'bow'), anchor: [41, 458], at: [120, 62], z: -1, rot: -(fSh + fEl) * 0 + lower * 40 - 4},
            ] : []},
          ]},
        ]},
        {part: PF(FL, 'head'), anchor: [137, 418], at: [204, 132], z: -1, rot: -12 * look + sway('fh', t, 2) + nam * 14,
          children: [{part: PF(FL, 'hair'), anchor: tp(FL, 'hair'), at: [60, 120], z: -1, rot: sway('fhr', t, 10, 0.5) + wave(t, 6, 3)}]},
        {part: PF(FL, 'uarm_a'), anchor: [88, 37], at: [158, 174], rot: nSh, children: [
          {part: PF(FL, 'farm_a'), anchor: [45, 33], at: [43, 231], rot: nEl, children: [
            {part: PF(FL, 'hand_open'), anchor: [36, 77], at: [78, 227], rot: nHd, opacity: join ? 0 : 1},
            {part: PF(FL, 'namaste'), anchor: [116, 190], at: [70, 222], rot: -(nSh + nEl) + wave(t, 1.5, 3), opacity: join},
          ]},
        ]},
      ],
    }],
  };
};

const nidraFlat = (t: number): Bone => {
  const offer = act(t, 4.0, 4.9, 0, 1, 0.1, 0.1);
  const hair = (n: string, at: [number, number], ph: number): Bone => ({part: PF(FN, n), anchor: tp(FN, n), at, z: -1, rot: -60 + wave(t, 8, 4.5, ph) + sway(n, t, 4)});
  return {
    part: PF(FN, 'skirt'), anchor: [96, 42], at: [0, 0], rot: wave(t, 2, 5),
    children: [
      {part: PF(FN, 'veil2'), anchor: [360, 30], at: [420, 60], z: -1, rot: wave(t, 7, 4.8, 0.3)},
      {part: PF(FN, 'torso'), anchor: [123, 269], at: [96, 42], rot: wave(t, 1.5, 5, 0.2), children: [
        {part: PF(FN, 'uarm_b'), anchor: [48, 36], at: [210, 60], z: -1, rot: 25 + wave(t, 4, 4.5), children: [
          {part: PF(FN, 'farm_b'), anchor: [66, 33], at: [117, 234], rot: -20 + wave(t, 6, 4.5, 0.2), children: [
            {part: PF(FN, 'hand_open'), anchor: [177, 60], at: [33, 267], rot: -70 + wave(t, 8, 4.5, 0.4)}]}]},
        {part: PF(FN, 'veil1'), anchor: [372, 57], at: [380, 110], z: -1, rot: wave(t, 8, 5.2)},
        {part: PF(FN, 'head'), anchor: [124, 326], at: [92, 26], z: -1, rot: wave(t, 2.5, 6) + offer * -6, children: [
          hair('hair1', [300, 110], 0), hair('hair2', [330, 170], 0.3), hair('hair3', [280, 230], 0.6)]},
        {part: PF(FN, 'uarm_a'), anchor: [54, 36], at: [230, 51], rot: 20 + offer * 40 + wave(t, 3, 4.5, 0.1), children: [
          {part: PF(FN, 'farm_a'), anchor: [45, 33], at: [114, 231], rot: 10 + offer * 30 + wave(t, 4, 4.5, 0.3), children: [
            {part: PF(FN, 'hand_palm'), anchor: [210, 64], at: [81, 267], rot: -80 + offer * 10 + wave(t, 5, 4.5, 0.5)}]}]},
      ]},
    ],
  };
};

const FlatSparkles: React.FC<{t: number; cx: number; cy: number; o: number}> = ({t, cx, cy, o}) => (
  <AbsoluteFill>
    {Array.from({length: 18}, (_, i) => {
      const a = i * 2.4 + t * 0.8, r = 180 + (i % 5) * 50 + wave(t, 12, 2, i * 0.1);
      const s = 18 + (i % 3) * 8;
      return <div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * r, top: cy + Math.sin(a) * r * 1.3, width: s, height: s, opacity: o * (0.6 + 0.4 * Math.sin(t * 4 + i)),
        background: '#fff6c8', clipPath: 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)', transform: `rotate(${t * 60 + i * 20}deg)`}} />;
    })}
  </AbsoluteFill>
);

export const StyleFlat: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const pop = act(t, 2.0, 2.7, 0, 1, 0, 0.15);
  const fl = (n: number) => 0.85 + 0.15 * Math.sin(t * 9 + n);
  return (
    <AbsoluteFill style={{background: '#1b2340', overflow: 'hidden'}}>
      <Img src={staticFile('doc/2026-11-04-urmila/style/flat_bg.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.02 + t * 0.004})`}} />
      <div style={{position: 'absolute', left: FLATFIRE[0] - 140, top: FLATFIRE[1] - 150, width: 280, height: 220, borderRadius: '50%', background: 'rgba(255,190,90,0.22)', opacity: fl(0)}} />
      <FlatSparkles t={t} cx={720} cy={640} o={interpolate(t, [1.9, 2.3, 7], [0, 1, 0.5], cl)} />
      <Puppet root={nidraFlat(t)} x={640} y={600 + wave(t, 14, 4)} scale={0.66 * Math.max(0.001, pop)} style={{opacity: Math.min(1, pop * 1.5)}} />
      <div style={{position: 'absolute', left: 150, top: 1585, width: 520, height: 44, borderRadius: '50%', background: 'rgba(0,0,0,0.28)'}} />
      {t >= 5.0 && <div style={{position: 'absolute', left: 0, top: 0, transform: 'translate(590px, 1600px) rotate(-88deg) scale(0.72)', transformOrigin: '0 0', opacity: interpolate(t, [5.0, 5.08], [0, 1], cl)}}>
        <Img src={staticFile(FL.bow.src)} style={{position: 'absolute', left: -41, top: -458, width: FL.bow.w, height: FL.bow.h}} />
      </div>}
      <Puppet root={lakshmanFlat(t)} x={330} y={1300} scale={0.72} />
      <Audio src={staticFile('puppet/urmila/span.wav')} endAt={210} />
    </AbsoluteFill>
  );
};
const FLATFIRE: [number, number] = [800, 1210];

// ---------------------------------------------------------------- V2: AniDoc painted keyframes
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
// distance from point to a polyline (her body axis): flutter grows away from the body, so face and torso stay still
const distPoly = (x: number, y: number, pts: [number, number][]) => {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    const dx = bx - ax, dy = by - ay; const L = dx * dx + dy * dy;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
    best = Math.min(best, Math.hypot(x - ax - u * dx, y - ay - u * dy));
  }
  return best;
};
type KeyLife = {body: [number, number][][]; region: [number, number, number, number]; chest: [number, number]; amp: number};
const lifeWarp = (t: number, L: KeyLife): Warp => (x, y) => {
  let dx = 0, dy = 0;
  const [x0, y0, x1, y1] = L.region;
  if (x > x0 - 60 && x < x1 + 60 && y > y0 - 60 && y < y1 + 60) {
    const d = Math.min(...L.body.map((b) => distPoly(x, y, b)));
    const m = sm(40, 170, d) * sm(x0 - 60, x0 + 40, x) * (1 - sm(y1 - 40, y1 + 60, y)) * sm(y0 - 60, y0 + 30, y) * (1 - sm(x1 - 40, x1 + 60, x));
    const A = L.amp * m;
    dx = A * Math.sin(y * 0.012 - t * 1.6 + x * 0.004);
    dy = A * 0.6 * Math.cos(x * 0.010 - t * 1.25 + y * 0.003);
  }
  const r = Math.hypot(x - L.chest[0], y - L.chest[1]);
  const br = (1 - sm(60, 230, r)) * wave(t, 1, 3.4);
  return [dx, dy - br * 3.2];
};
export const K1: KeyLife = {body: [[[590, 130], [650, 300], [690, 520], [700, 760]], [[650, 300], [400, 320], [280, 310]], [[690, 300], [870, 500], [900, 540]]], region: [180, 0, 1024, 1060], chest: [250, 1000], amp: 8};
const K2: KeyLife = {body: [[[700, 190], [790, 380], [820, 620], [820, 900]], [[760, 430], [600, 560], [470, 600]]], region: [380, 0, 1024, 1180], chest: [230, 900], amp: 9};

const Embers: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 22}, (_, i) => {
      const life = 2.2 + (i % 5) * 0.4, ph = ((t + i * 0.37) % life) / life;
      return <div key={i} style={{position: 'absolute', left: x + Math.sin(i * 3.1 + ph * 6) * 40 * ph + (i % 7 - 3) * 10, top: y - ph * 360, width: 4, height: 4, borderRadius: 4,
        background: '#ffcf70', boxShadow: '0 0 8px 3px rgba(255,150,50,0.8)', opacity: (1 - ph) * 0.9}} />;
    })}
  </AbsoluteFill>
);

export const KeyShot: React.FC<{src: string; t: number; life: KeyLife; cam: {s: number; x: number; y: number}; fire: [number, number]}> = ({src, t, life, cam, fire}) => {
  const S = 1.25; // 1024x1536 → cover 1080x1920
  const F = [fire[0] * S - 100, fire[1] * S];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', left: -100, top: 0, width: 1024, height: 1536, transform: `scale(${S})`, transformOrigin: '0 0'}}>
          <MeshImg src={src} w={1024} h={1536} warp={lifeWarp(t, life)} cols={40} rows={60} margin={20} />
        </div>
        <div style={{position: 'absolute', left: F[0] - 380, top: F[1] - 380, width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,150,60,0.35), rgba(255,120,40,0) 65%)', mixBlendMode: 'screen', opacity: 0.7 + 0.3 * noise2D('kf', t * 6, 0)}} />
        <Embers t={t} x={F[0]} y={F[1] - 20} />
        <Mist t={t} y={1350} o={0.25} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const StyleAniDoc: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cut = 5.15;
  // shot 1: start low on Lakshman, tilt up to reveal Nidra Devi as she forms, then a slow push
  const s1 = {s: k(t, [0, 2.0, 3.6, 5.2], [1.45, 1.45, 1.08, 1.12]), x: k(t, [0, 2.0, 3.6], [240, 225, 0]), y: k(t, [0, 2.0, 3.6, 5.2], [-425, -410, 40, 30])};
  const s2 = {s: k(t, [cut, 7], [1.04, 1.12]), x: k(t, [cut, 7], [0, 30]), y: k(t, [cut, 7], [0, -40])};
  const reveal = k(t, [1.9, 3.2], [0, 1]);
  const flash = interpolate(t, [cut - 0.08, cut, cut + 0.25], [0, 0.55, 0], cl);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < cut ? (
        <>
          <KeyShot src="doc/2026-11-04-urmila/style/anidoc_k1.png" t={t} life={K1} cam={s1} fire={[930, 1290]} />
          <Stars t={t} cx={700} cy={620} r={480} n={60} o={reveal} seed="ad1" swirl={0.25} />
        </>
      ) : (
        <>
          <KeyShot src="doc/2026-11-04-urmila/style/anidoc_k2.png" t={t} life={K2} cam={s2} fire={[930, 1300]} />
          <Stars t={t} cx={760} cy={600} r={420} n={45} o={0.8} seed="ad2" swirl={0.2} />
        </>
      )}
      <Fireflies t={t} n={14} seed="adf" />
      <AbsoluteFill style={{background: 'rgba(170,200,255,1)', opacity: flash, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))'}} />
      <Audio src={staticFile('puppet/urmila/span.wav')} endAt={210} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- V4: leather shadow puppets (tholu bommalata)
import SR from '../../../public/puppet/urmila/st_srig.json';
import S2R from '../../../public/puppet/urmila/st_s2rig.json';
const SL = (SR as Record<string, R>).lk_shadow, SN = (S2R as Record<string, R>).nd_shadow;

// world position of a point inside a chain of bones (root first), for the control rods
const chainPoint = (x: number, y: number, s: number, chain: Bone[], p: [number, number]): [number, number] => {
  let q = p;
  for (let i = chain.length - 1; i >= 0; i--) {
    const b = chain[i];
    const a = ((b.rot ?? 0) * Math.PI) / 180, sc = b.scale ?? 1;
    const dx = (q[0] - b.anchor[0]) * sc, dy = (q[1] - b.anchor[1]) * sc;
    const at = i === 0 ? [0, 0] : b.at;
    q = [at[0] + dx * Math.cos(a) - dy * Math.sin(a) + (b.dx ?? 0), at[1] + dx * Math.sin(a) + dy * Math.cos(a) + (b.dy ?? 0)];
  }
  return [x + q[0] * s, y + q[1] * s];
};

const lakshmanShadow = (t: number) => {
  const br = wave(t, 1, 3.2);
  const look = act(t, 2.05, 2.6, 0, 1, 0.18, 0.18);
  const lower = act(t, 4.3, 5.0, 0, 1, 0.12, 0.08);
  const nam = act(t, 5.25, 6.05, 0, 1, 0.1, 0.06);
  const join = t >= 5.95;
  const held = t < 5.0;
  const nSh = -20 - 12 * look + wave(t, 3, 3.2, 0.2) - 40 * nam;
  const nEl = -25 - 20 * look - 95 * lag((x) => act(x, 5.25, 6.05, 0, 1), t, 0.07);
  const fSh = -30 - 20 * lower + 34 * nam + wave(t, 2, 3.2);
  const fEl = -40 + 35 * lower - 95 * lag((x) => act(x, 5.25, 6.05, 0, 1), t, 0.07);
  const legs: Bone = {part: PF(SL, 'legs'), anchor: [380, 40], at: [0, 0], rot: wave(t, 1, 2.6)};
  const torso: Bone = {part: PF(SL, 'torso'), anchor: [260, 550], at: [370, 40], rot: br - 4 * look + 8 * nam};
  const uA: Bone = {part: PF(SL, 'uarm_a'), anchor: [85, 22], at: [180, 185], rot: nSh};
  const fA: Bone = {part: PF(SL, 'farm_open'), anchor: [40, 28], at: [30, 225], rot: nEl, opacity: join ? 0 : 1};
  const nm: Bone = {part: PF(SL, 'namaste'), anchor: [40, 250], at: [30, 225], rot: -(nSh + nEl) - 25 + wave(t, 2, 3), opacity: join ? 1 : 0};
  const uB: Bone = {part: PF(SL, 'uarm_b'), anchor: [92, 23], at: [410, 200], z: -1, rot: fSh};
  const fB: Bone = {part: PF(SL, 'farm_fist'), anchor: [37, 25], at: [25, 226], rot: fEl, opacity: join ? 0 : 1};
  const bow: Bone = {part: PF(SL, 'bow'), anchor: [60, 500], at: [178, 232], z: -1, rot: -(fSh + fEl) - 6 + lower * 55};
  const head: Bone = {part: PF(SL, 'head'), anchor: [195, 405], at: [300, 42], z: -1, rot: -12 * look + 16 * nam + sway('sh', t, 2)};
  fA.children = []; uA.children = [fA, nm]; fB.children = held ? [bow] : []; uB.children = [fB];
  torso.children = [uB, head, uA]; legs.children = [torso];
  return {root: legs, hand: [legs, torso, uA, fA] as Bone[], body: [legs, torso] as Bone[]};
};

const nidraShadow = (t: number) => {
  const offer = act(t, 4.0, 4.9, 0, 1, 0.1, 0.12);
  const skirt: Bone = {part: PF(SN, 'skirt'), anchor: [146, 54], at: [0, 0], rot: wave(t, 2.5, 5)};
  const torso: Bone = {part: PF(SN, 'torso'), anchor: [162, 430], at: [146, 54], rot: wave(t, 1.5, 5, 0.2)};
  const head: Bone = {part: PF(SN, 'head'), anchor: [120, 346], at: [154, 30], z: -1, rot: wave(t, 2, 6) - 5 * offer};
  const uA: Bone = {part: PF(SN, 'uarm_a'), anchor: [74, 28], at: [50, 93], rot: 30 + 45 * offer + wave(t, 3, 4.5)};
  const fA: Bone = {part: PF(SN, 'farm_palm'), anchor: [39, 33], at: [33, 177], flip: true, rot: -35 - 15 * offer + wave(t, 4, 4.5, 0.2)};
  const uB: Bone = {part: PF(SN, 'uarm_b'), anchor: [71, 23], at: [285, 88], z: -1, rot: -15 + wave(t, 4, 4.5, 0.4)};
  const fB: Bone = {part: PF(SN, 'farm_open'), anchor: [33, 31], at: [37, 177], z: -1, rot: 30 + wave(t, 6, 4.5, 0.5)};
  const v = (n: string, an: [number, number], at: [number, number], ph: number, z = -1): Bone => ({part: PF(SN, n), anchor: an, at, z, rot: wave(t, 7, 5, ph)});
  uA.children = [fA]; uB.children = [fB];
  torso.children = [uB, v('veil1', [33, 20], [250, 160], 0), head, uA];
  skirt.children = [v('veil2', [39, 66], [420, 120], 0.3), v('veil3', [39, 132], [300, 330], 0.6), torso];
  return {root: skirt, hand: [skirt, torso, uA, fA] as Bone[]};
};

const Rod: React.FC<{from: [number, number]; to?: [number, number]}> = ({from, to = [from[0] + 60, 2050]}) => {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  return <div style={{position: 'absolute', left: from[0], top: from[1], width: Math.hypot(dx, dy), height: 5, background: 'rgba(40,18,6,0.75)', transformOrigin: '0 50%',
    transform: `rotate(${Math.atan2(dy, dx)}rad)`, filter: 'blur(1.5px)', borderRadius: 3}} />;
};

export const StyleShadow: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const lamp = 0.93 + 0.07 * noise2D('lamp', t * 3, 0) + 0.03 * noise2D('lamp2', t * 11, 0);
  const press = act(t, 1.9, 2.9, 0, 1, 0, 0.05); // Nidra is pressed onto the screen: from a big blurred shadow to sharp
  const L = lakshmanShadow(t), N = nidraShadow(t);
  const LS = 0.6, LX = 370, LY = 1290 + wave(t, 6, 2.6);
  const NS = 0.58 * (1.25 - 0.25 * press), NX = 700 + wave(t, 10, 5), NY = 640 + wave(t, 16, 4);
  const puppet: React.CSSProperties = {mixBlendMode: 'multiply'};
  return (
    <AbsoluteFill style={{background: '#2a1408', overflow: 'hidden'}}>
      {/* the cloth screen lit from behind by an oil lamp */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 52% 52%, #fff4d6 0%, #f6d79b 30%, #d99a55 62%, #7a3a14 100%)`, filter: `brightness(${lamp})`}} />
      <AbsoluteFill style={{opacity: 0.18, mixBlendMode: 'multiply'}}>
        <svg width="1080" height="1920"><filter id="cloth"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves="2" seed="4" /></filter><rect width="1080" height="1920" filter="url(#cloth)" /></svg>
      </AbsoluteFill>
      <div style={{...puppet, position: 'absolute', left: -190, top: 800, transform: `rotate(${wave(t, 1.2, 4)}deg) scale(1.4)`, transformOrigin: '50% 100%', filter: 'blur(1.2px)'}}>
        <Img src={staticFile(SN.tree.src)} style={{width: SN.tree.w, height: SN.tree.h}} /></div>
      <div style={{...puppet, position: 'absolute', left: 720, top: 1180, transform: `rotate(${wave(t, 0.8, 5)}deg) scale(1.0)`, transformOrigin: '50% 100%', filter: 'blur(1.2px)'}}>
        <Img src={staticFile(SN.hut.src)} style={{width: SN.hut.w, height: SN.hut.h}} /></div>
      <Rod from={[150 + 260, 1450]} to={[420, 2050]} />
      <Rod from={[880, 1500]} to={[900, 2050]} />
      {/* Nidra Devi */}
      <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, press * 1.6), filter: `blur(${(1 - press) * 16 + 0.6}px)`, ...puppet}}>
        <Puppet root={N.root} x={NX} y={NY} scale={NS} />
      </div>
      {press > 0.3 && <Rod from={chainPoint(NX, NY, NS, N.hand, [200, 140])} />}
      {press > 0.3 && <Rod from={[NX + 20, NY + 150]} to={[NX + 120, 2050]} />}
      {/* Lakshman */}
      <div style={{position: 'absolute', inset: 0, filter: 'blur(0.6px) saturate(1.15)', ...puppet}}>
        {t >= 5.0 && <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(${600}px, ${1560}px) rotate(-86deg) scale(${LS})`, transformOrigin: '0 0'}}>
          <Img src={staticFile(SL.bow.src)} style={{position: 'absolute', left: -60, top: -500, width: SL.bow.w, height: SL.bow.h}} /></div>}
        <Puppet root={L.root} x={LX} y={LY} scale={LS} />
      </div>
      <Rod from={chainPoint(LX, LY, LS, L.hand, [150, 230])} to={[560, 2050]} />
      <Rod from={chainPoint(LX, LY, LS, L.body, [260, 300])} to={[300, 2050]} />
      {/* stage frame + lamp vignette */}
      <div style={{position: 'absolute', left: 0, top: 1720, width: 1080, height: 200, background: 'linear-gradient(#3a1d0c, #1c0d04)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 52% 50%, rgba(0,0,0,0) 50%, rgba(30,10,0,0.55))'}} />
      <Audio src={staticFile('puppet/urmila/span.wav')} endAt={210} />
    </AbsoluteFill>
  );
};
