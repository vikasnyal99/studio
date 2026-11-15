import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Puppet, act, blinkAt, mouthAt, Cue, wave} from '../../puppet/Puppet';
import {MeshImg, Warp} from '../../puppet/Mesh';
import {Fire, Fireflies, Layer, Mist, Stars, nidraWide, FIRE, lakshmanCU, nidraCU} from './PuppetTest';
import {PoseImg, RIG} from './StyleTest';
import {DocCaptions, Fonts, Label, Particles, Rain, Rays, Slam, Title} from '../../doc/Doc';
import MOUTH from '../../../public/puppet/urmila/full/mouth_v2.json';
import {LEAD, MAP} from './timemap';

// Urmila Short, full version (7 Nov) in the user's chosen MIX:
//   AniDoc painted keyframes that live (mesh flutter on hair/cloth, breathing, light, particles, camera)
//   + pose drawings bent on the mesh where a limb must move (bow lowered, namaste)
//   + the lip-sync puppet close-ups for the two spoken lines (Lakshman, Nidra Devi).
// Narration: video-studio voice/narration_clean.wav (repeat at 25.55-29.30 cut, DeepFilterNet + warm EQ, -14 LUFS).
// 1080x1920, 30 fps. Times are seconds in the new (cut) narration.

const FPS = 30;
const W = 1080, H = 1920;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const k = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, {...cl, easing: io});
const cues = (MOUTH as {mouthCues: Cue[]}).mouthCues; // Rhubarb on narration_v2 (new-audio seconds)
// v2 recording (10 Nov): the picture timeline below is still written in v1 seconds; MAP (word-matched old->new times)
// re-times it so every cut, slam, blink and gesture lands on the same word of the new, slower, more emotional read.
const lin = (t: number, xs: number[], ys: number[]) => {
  if (t <= xs[0]) return ys[0] + (t - xs[0]);
  for (let i = 1; i < xs.length; i++) if (t <= xs[i]) return ys[i - 1] + (t - xs[i - 1]) * (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]);
  return ys[ys.length - 1] + (t - xs[xs.length - 1]);
};
const OLD = MAP.map((m) => m[0]), NEW = MAP.map((m) => m[1]);
export const toNew = (t: number) => lin(t, OLD, NEW);
const toOld = (t: number) => lin(t, NEW, OLD);
const mouthNew = (T: number, a: number, b: number) => mouthAt(cues, toNew(T) - LEAD, toNew(a) - LEAD, toNew(b) - LEAD);
const A = 'doc/2026-11-04-urmila/';
const R = 'doc/2026-11-04-urmila/redraw/';
const BL = 'doc/2026-11-04-urmila/blink/';
// 8 Nov: the user found mesh motion on painted stills (hair/cloth wind, flames, breathing, head tilts, brows/smiles, moon glints)
// unnatural -> painted keyframes stay still (camera drift, light and particles only); blinks/eyes opening are kept.
const LIVING = false;
const sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ------------------------------------------------------------------ living keyframe
// flow: [cx, cy, rx, ry, amp] in 0-1 picture units (hair, saree, veil, cape...): those areas ripple like cloth in a slow
// wind; everything else (faces, palaces) stays still. breath: [cx, cy, r] rises/falls gently.
type Flow = [number, number, number, number, number];
type Fx = 'stars' | 'fireflies' | 'rain' | 'lightning' | 'rays' | 'dust' | 'embers' | 'petals' | 'mist' | 'sleep' | 'gold';
// face: eyes = box around both eyes (0-1). closed = the eyes-closed overlay (scripts/blink-patch.py), blinks every 3-5 s.
// open: [a, b] seconds into the shot where closed eyes slowly OPEN (waking). brow / smile: [[sec, value], ...] key values
// (brow +1 = raised, -1 = knitted/frown; smile 0..1); between keys it eases. mouth: [cx, cy, width] (0-1) for the smile.
// Without keys a face still drifts very slightly (brows, mouth corners) so it never looks frozen.
// head: [cx, cy, rx, ry] ellipse around the head; it turns about the neck (bottom of the ellipse). tilt: [[sec, deg]] keys; bob: laugh bounce (deg).
type Face = {eyes: [number, number, number, number]; closed?: string; seed?: number; noBlink?: boolean; open?: [number, number];
  head?: [number, number, number, number]; tilt?: [number, number][]; bob?: number;
  brow?: [number, number][]; smile?: [number, number][]; mouth?: [number, number, number]};
type KeyShot = {
  src: string; w: number; h: number; faces?: Face[];
  flow?: Flow[]; breath?: [number, number, number][];
  cam: {z: [number, number]; p: [[number, number], [number, number]]; ts?: [number, number]; hits?: number[]}; // focus 0-1 from → to; hits = quick punch-in kicks (s)
  glints?: {pts: [number, number][]; start: number; step: number; r: number}; // lights that come on one after another (moons passing)
  lamps?: [number, number, number][]; // [x, y, radius px] flickering warm glow (picture units for x,y)
  flames?: [number, number, number, number][]; // [x, yBase, halfWidth, height] (0-1): the painted flame bends and flickers in the wind
  wind?: number; // strength of hair/cloth wind (default 1)
  fx?: Fx[]; focus?: [number, number]; flashes?: number[]; arrow?: {at: number; from: [number, number]; to: [number, number]};
};

const keyed = (ks: [number, number][] | undefined, t: number) => {
  if (!ks || !ks.length) return 0;
  if (ks.length === 1) return ks[0][1];
  return interpolate(t, ks.map((q) => q[0]), ks.map((q) => q[1]), {...cl, easing: io});
};
const lifeWarp = (t: number, s: KeyShot & {t0?: number}, CW: number, CH: number): Warp => (x, y) => {
  const u = x / CW, v = y / CH;
  let dx = 0, dy = 0;
  for (const [cx, cy, rx, ry, amp] of s.flow ?? []) {
    const d = ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2;
    if (d >= 1) continue;
    const w = (1 - d) ** 2 * amp * 1.9 * (s.wind ?? 1);
    // a slow travelling wave (breeze through hair / cloth) + a gentle push that comes and goes
    dx += w * (Math.sin(y * 0.006 - t * 1.25 + x * 0.002) + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.55 + cx * 7)));
    dy += w * 0.45 * Math.cos(x * 0.006 - t * 1.05 + y * 0.002);
  }
  for (const [i, f] of (s.faces ?? []).entries()) {
    const [x0, y0, x1, y1] = f.eyes;
    const ew = (x1 - x0) * CW, eh = (y1 - y0) * CH;
    const ecx = (x0 + x1) / 2 * CW, ecy = (y0 + y1) / 2 * CH;
    const sc = ew / 300; // expression size relative to a ~300 px pair of eyes
    const brow = keyed(f.brow, t - (s.t0 ?? 0)) + noise2D('fb' + i + s.src, t * 0.35, 0) * 0.35;
    // brows: an ellipse just above the eyes; raise lifts it, frown pulls it down and toward the nose
    const bx = (x - ecx) / (ew * 0.6), by = (y - (ecy - eh * 0.9)) / (eh * 0.5);
    const bw = Math.max(0, 1 - bx * bx - by * by);
    if (bw > 0) {
      const ww = bw * bw;
      dy -= ww * brow * 5 * sc;
      if (brow < 0) dx -= ww * brow * 2.5 * sc * Math.sign(x - ecx);
    }
    if (f.mouth) {
      const [mx, my, mw] = f.mouth;
      const smile = keyed(f.smile, t - (s.t0 ?? 0)) + 0.25 + noise2D('fs' + i + s.src, t * 0.3, 0) * 0.25;
      const MX = mx * CW, MY = my * CH, Mw = mw * CW;
      const ux = (x - MX) / (Mw * 0.75), uy = (y - MY) / (Mw * 0.4);
      const mwt = Math.max(0, 1 - ux * ux - uy * uy);
      if (mwt > 0) {
        const side = Math.min(1, Math.abs(ux) * 1.6); // corners move, the centre of the lips stays
        dy -= mwt * mwt * side * smile * 3.2 * (Mw / 120);
        dx += mwt * mwt * side * smile * 1.6 * (Mw / 120) * Math.sign(ux);
      }
    }
  }
  for (const [i, [fx, fy, fw, fh]] of (s.flames ?? []).entries()) {
    const u0 = (x / CW - fx) / fw, k = (fy - y / CH) / fh; // k: 0 at the flame base, 1 at the tip
    if (k > -0.15 && k < 1.6 && Math.abs(u0) < 1.8) {
      const across = Math.max(0, 1 - (u0 / 1.8) ** 2), up = Math.min(1.4, Math.max(0, k)) ** 1.6;
      const sway = 0.55 * noise2D('fl' + i, t * 2.2, 0) + 0.3 * Math.sin(t * 7.3 + i) + 0.15 * Math.sin(t * 13.1);
      dx += across * up * sway * fw * CW * 0.9;
      dy -= across * up * (0.12 + 0.1 * Math.sin(t * 9.7 + i)) * fh * CH * 0.5;
    }
  }
  for (const [i, f] of (s.faces ?? []).entries()) {
    if (!f.head) continue;
    const [hx, hy, hrx, hry] = f.head;
    const px0 = hx * CW, py0 = (hy + hry) * CH; // neck pivot
    const ex = (x - hx * CW) / (hrx * CW * 1.15), ey = (y - hy * CH) / (hry * CH * 1.15);
    const wgt = Math.max(0, 1 - ex * ex - ey * ey);
    if (wgt <= 0) continue;
    const ww = Math.min(1, wgt * 2.2) ** 2;
    const rel = t - (s.t0 ?? 0);
    const deg = keyed(f.tilt, rel) + noise2D('hd' + i + s.src, t * 0.3, 0) * 1.1 + (f.bob ? Math.abs(Math.sin(rel * Math.PI * 3.2)) * f.bob : 0);
    const a = (deg * ww * Math.PI) / 180;
    const rx = x + dx - px0, ry = y + dy - py0;
    const nx = px0 + rx * Math.cos(a) - ry * Math.sin(a), ny = py0 + rx * Math.sin(a) + ry * Math.cos(a);
    dx = nx - x; dy = ny - y;
  }
  const br = wave(t, 1, 3.6);
  for (const [cx, cy, r] of s.breath ?? []) {
    const d = Math.hypot((u - cx) * CW, (v - cy) * CH);
    dy -= (1 - sm(0, r * CW, d)) * br * 3;
  }
  return [dx, dy];
};

const Key: React.FC<{s: KeyShot; len: number; t0: number; lead?: number}> = ({s, len, t0, lead = 0}) => {
  const fr = useCurrentFrame();
  const t = fr / FPS - lead, T = t0 + t; // lead: a fade-in starts this many seconds before the cut // T: absolute (for warps that should not jump between shots of the same picture)
  const sc = Math.max(W / s.w, H / s.h);
  const CW = Math.round(s.w * sc), CH = Math.round(s.h * sc);
  const [a, b] = s.cam.ts ?? [0, len / FPS];
  const p = k(t, [a, b], [0, 1]);
  const kick = (s.cam.hits ?? []).reduce((m, h) => m + (t >= h ? 0.075 * Math.exp(-(t - h) / 0.22) * Math.min(1, (t - h) / 0.06) : 0), 0);
  const z = s.cam.z[0] + (s.cam.z[1] - s.cam.z[0]) * p + kick;
  const fx = s.cam.p[0][0] + (s.cam.p[1][0] - s.cam.p[0][0]) * p;
  const fy = s.cam.p[0][1] + (s.cam.p[1][1] - s.cam.p[0][1]) * p;
  // put the focus point at the frame centre, but never show past the picture edge
  const PW = CW * z, PH = CH * z;
  const tx = Math.min(0, Math.max(W - PW, W / 2 - fx * PW));
  const ty = Math.min(0, Math.max(H - PH, H / 2 - fy * PH));
  const flash = (s.flashes ?? []).reduce((m, at) => Math.max(m, interpolate(t, [at, at + 0.04, at + 0.12, at + 0.2, at + 0.45], [0, 0.85, 0.2, 0.6, 0], cl)), 0);
  const F = new Set(s.fx ?? []);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: tx, top: ty, width: CW, height: CH, transform: `scale(${z})`, transformOrigin: '0 0'}}>
        {LIVING ? <MeshImg src={s.src} w={CW} h={CH} warp={lifeWarp(T, {...s, t0}, CW, CH)} cols={s.faces ? 44 : 30} rows={s.faces ? 76 : 52} margin={24} />
          : <Img src={staticFile(s.src)} style={{position: 'absolute', left: 0, top: 0, width: CW, height: CH}} />}
        {(s.faces ?? []).map((f, i) => {
          if (!f.closed) return null;
          let o = 0;
          if (!f.noBlink) { const b = blinkAt(t, (f.seed ?? i) + 3, 1); o = b === 'closed' ? 1 : b === 'half' ? 0.55 : 0; }
          if (f.open) o = Math.max(o, interpolate(t, [f.open[0], f.open[1]], [1, 0], {...cl, easing: io}) * (t < f.open[1] ? 1 : 0));
          if (o <= 0) return null;
          return LIVING ? <MeshImg key={'f' + i} src={f.closed} w={CW} h={CH} warp={lifeWarp(T, {...s, t0}, CW, CH)} cols={44} rows={76} margin={24} style={{opacity: o}} />
            : <Img key={'f' + i} src={staticFile(f.closed)} style={{position: 'absolute', left: 0, top: 0, width: CW, height: CH, opacity: o}} />;
        })}
        {(s.lamps ?? []).map(([x, y, r], i) => (
          <div key={i} style={{position: 'absolute', left: x * CW - r, top: y * CH - r, width: 2 * r, height: 2 * r, borderRadius: '50%', mixBlendMode: 'screen',
            background: 'radial-gradient(circle, rgba(255,190,90,0.55), rgba(255,140,40,0) 65%)', opacity: 0.55 + 0.35 * noise2D('lamp' + i, T * 6, 0) + 0.1 * noise2D('lmp' + i, T * 17, 0)}} />
        ))}
        {LIVING && s.glints && s.glints.pts.map(([x, y], i) => {
          const on = interpolate(t, [s.glints!.start + i * s.glints!.step, s.glints!.start + i * s.glints!.step + 0.18], [0, 1], cl);
          const pulse = on * (0.75 + 0.25 * Math.sin(t * 3 + i));
          const R0 = s.glints!.r * CW;
          return <div key={'g' + i} style={{position: 'absolute', left: x * CW - R0, top: y * CH - R0, width: 2 * R0, height: 2 * R0, borderRadius: '50%', mixBlendMode: 'screen', opacity: pulse,
            background: 'radial-gradient(circle, rgba(235,245,255,0.95) 0%, rgba(190,215,255,0.55) 32%, rgba(150,180,255,0) 70%)'}} />;
        })}
      </div>
      {F.has('mist') && <Mist t={T} y={1500} o={0.28} />}
      {F.has('rays') && <Rays focus={s.focus ?? [70, 10]} />}
      {F.has('dust') && <Particles n={40} seed={'d' + s.src} color="rgba(255,236,200,0.8)" rise={0.25} size={4} />}
      {F.has('gold') && <Particles n={30} seed={'g' + s.src} color="rgba(255,215,120,0.9)" rise={0.5} size={4} glow />}
      {F.has('embers') && <Particles n={36} seed={'e' + s.src} color="#ff9a3c" rise={2.2} size={5} glow />}
      {F.has('stars') && <Stars t={T} cx={540} cy={700} r={700} n={60} o={0.7} seed={'st' + s.src} swirl={0.08} />}
      {F.has('sleep') && <Particles n={40} seed={'sl' + s.src} color="rgba(170,200,255,0.95)" rise={0.35} size={4} glow />}
      {F.has('fireflies') && <Fireflies t={T} n={18} seed={'ff' + s.src} />}
      {F.has('petals') && <Petals t={T} />}
      {F.has('rain') && <Rain />}
      {s.arrow && <Arrow t={t} a={s.arrow} />}
      {flash > 0 && <AbsoluteFill style={{background: 'rgba(205,190,255,1)', opacity: flash, mixBlendMode: 'screen'}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45))'}} />
    </AbsoluteFill>
  );
};

const Petals: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    {Array.from({length: 16}, (_, i) => {
      const sp = 60 + random('pv' + i) * 60, x0 = random('px' + i) * W;
      const y = ((random('py' + i) * H + t * sp) % (H + 80)) - 40;
      const x = x0 + Math.sin(t * 1.3 + i) * 40;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 9, borderRadius: '60% 40% 60% 40%', background: 'rgba(250,236,240,0.9)',
        transform: `rotate(${t * 90 + i * 40}deg)`, boxShadow: '0 0 6px rgba(255,255,255,0.5)'}} />;
    })}
  </AbsoluteFill>
);

const Arrow: React.FC<{t: number; a: NonNullable<KeyShot['arrow']>}> = ({t, a}) => {
  const p = interpolate(t, [a.at, a.at + 0.28], [0, 1], cl);
  if (t < a.at || p >= 1) return null;
  const x = a.from[0] + (a.to[0] - a.from[0]) * p, y = a.from[1] + (a.to[1] - a.from[1]) * p;
  const ang = Math.atan2(a.to[1] - a.from[1], a.to[0] - a.from[0]);
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: x - 420, top: y - 6, width: 420, height: 12, transformOrigin: '100% 50%', transform: `rotate(${ang}rad)`, borderRadius: 8,
        background: 'linear-gradient(90deg, rgba(255,200,80,0), rgba(255,230,150,0.9) 80%, #fff)', boxShadow: '0 0 30px 8px rgba(255,200,90,0.7)'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the puppet beat (19.77-36.45)
const CUT_W = 24.3; // wide pose shot starts
const PoseWide: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS + t0;
  const bow = act(t, 24.45, 25.15, 0, 1, 0.12, 0.1) * 18;
  const nod = act(t, 24.6, 25.25, 0, 1, 0.1, 0.1) * 7;
  const swap1 = k(t, [25.55, 25.7], [0, 1]); // "Lakshman ne haath…": bow goes down
  const swap2 = k(t, [26.3, 26.46], [0, 1]); // "…jode": namaste
  const smear = (a: number) => Math.sin(a * Math.PI) * 6;
  const foot = [RIG.x + (410 - 300) * RIG.s, RIG.y + (480 - 20) * RIG.s];
  const ps = 1.43 * RIG.s;
  const cam = k(t, [CUT_W, 27.15], [1.1, 1.17]);
  const flash = interpolate(t, [CUT_W, CUT_W + 0.25], [0.45, 0], cl);
  const grade = `brightness(0.74) saturate(0.85) hue-rotate(-6deg) drop-shadow(10px 4px 14px rgba(255,140,50,${0.22 + 0.08 * noise2D('rim', t * 5, 0)})) drop-shadow(-6px -4px 22px rgba(140,170,255,0.4))`;
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 62%'}}>
        <Layer src="bg3_clearing.png" t={t} depth={1} />
        <Mist t={t} y={1000} o={0.32} />
        <Fire t={t} x={FIRE[0]} y={FIRE[1]} s={0.55} />
        <Stars t={t} cx={760} cy={720} r={260} n={70} o={0.9} seed="form" swirl={0.6} />
        <div style={{position: 'absolute', left: 500, top: 380, width: 520, height: 820, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.35), rgba(150,180,255,0) 70%)', mixBlendMode: 'screen'}} />
        <Puppet root={nidraWide(t)} x={760} y={420 + wave(t, 10, 4)} scale={0.62} style={{opacity: 0.95, filter: 'brightness(0.9) drop-shadow(0 0 20px rgba(160,190,255,0.8))'}} />
        <div style={{position: 'absolute', left: foot[0] - 230, top: foot[1] - 30, width: 460, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)'}} />
        <div style={{position: 'absolute', left: foot[0] - 205 * ps, top: foot[1] - 905 * ps, width: 0, height: 0, transform: `scale(${ps})`, transformOrigin: '0 0', filter: grade}}>
          {swap1 < 1 && <PoseImg i={0} t={t} opacity={1 - swap1} blur={smear(swap1)} bow={bow} nod={nod} />}
          {swap1 > 0 && swap2 < 1 && <PoseImg i={1} t={t} opacity={swap1 * (1 - swap2)} blur={smear(swap1) + smear(swap2)} />}
          {swap2 > 0 && <PoseImg i={2} t={t} opacity={swap2} blur={smear(swap2)} />}
        </div>
        <Fireflies t={t} />
        <Layer src="bg4_ferns.png" t={t} depth={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45))'}} />
      <AbsoluteFill style={{background: 'rgba(170,200,255,1)', opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

const LkClose: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS, T = t + t0;
  const mouth = mouthNew(T, 27.1, 30.75);
  const b = blinkAt(t, 2);
  let eyes: string | null = T < 29.4 ? 'eyes_plead' : 'eyes_angry';
  if (b === 'closed') eyes = 'eyes_closed'; else if (b === 'half') eyes = 'eyes_half';
  const cam = k(t, [0, 3.6], [1, 1.08]);
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <Layer src="bg1_sky.png" t={T} depth={0.2} zoom={1.3} blur={6} />
      <Layer src="bg2_trees.png" t={T} depth={0.4} zoom={1.5} blur={10} />
      <div style={{position: 'absolute', right: -200, top: 200, width: 900, height: 1300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(140,170,255,0.35), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 35%'}}>
        <Puppet root={lakshmanCU(t, mouth, eyes)} x={545} y={2150} scale={2.12} style={{filter: 'drop-shadow(14px 0 30px rgba(120,160,255,0.35))'}} />
      </AbsoluteFill>
      <Fireflies t={T} n={12} seed="ff2" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

const NdClose: React.FC<{t0: number}> = ({t0}) => {
  const t = useCurrentFrame() / FPS, T = t + t0;
  // she mouths her own words; "devi boli" (narrator) stays closed
  const mouth = T >= 33.15 && T < 33.95 ? 'X' : mouthNew(T, 30.8, 36.4);
  const bl = blinkAt(t, 5, 1.8);
  const eyes = bl === 'closed' ? 'eyes_closed' : bl === 'half' ? 'eyes_half' : T > 35.9 ? 'eyes_down' : 'eyes_half';
  const shake = T > 31.1 && T < 32.9 ? Math.sin((T - 31.1) * Math.PI * 2 / 0.9) * 4 : 0;
  const palm = k(T, [34.0, 34.9], [0, 1]);
  const orb = k(T, [34.7, 35.7], [0, 1]);
  const cam = k(T, [t0, 34.0, 36.45], [1, 1.05, 1.15]);
  return (
    <AbsoluteFill style={{background: '#0b1226', overflow: 'hidden'}}>
      <Layer src="bg1_sky.png" t={T} depth={0.2} zoom={1.4} blur={8} />
      <Stars t={T} cx={540} cy={800} r={700} n={50} o={0.6} seed="bgst" swirl={0.05} />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '42% 62%'}}>
        <div style={{position: 'absolute', left: 40, top: 160, width: 1000, height: 1200, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.4), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
        <Puppet root={nidraCU(t, mouth, eyes, shake, palm, orb)} x={560} y={1950} scale={2.15} style={{filter: 'drop-shadow(0 0 30px rgba(160,190,255,0.6))'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ shot list
type Shot = {t: number; key?: KeyShot; kind?: 'pose' | 'lk' | 'nd' | 'title'; in?: 'cut' | 'fade' | 'black' | 'flash' | 'leak' | 'soft';
  label?: {text: string; sub?: string; at?: number; dur?: number}; slam?: {text: string; sub?: string; at?: number; color?: string}};
const P = (n: string, w = 1024, h = 1536) => ({src: A + n + '.png', w, h});
const RD = (n: string, w = 1024, h = 1536) => ({src: R + n + '.png', w, h});

export const SHOTS: Shot[] = [
{t: 0, in: 'black', key: {...RD('r03_eyes'), faces: [{eyes: [0.14, 0.525, 0.84, 0.625], closed: BL + 'r03.png', seed: 1, brow: [[0, 0.2], [1.3, 0], [2.4, -0.9], [3.4, -1]]}], flow: [[0.15, 0.5, 0.18, 0.4, 4], [0.85, 0.45, 0.15, 0.35, 4]], cam: {z: [1.06, 1.16], p: [[0.5, 0.52], [0.5, 0.5]]}, fx: ['fireflies']}},
{t: 3.4, in: 'fade', key: {...P('k03_moons'), flow: [[0.2, 0.62, 0.08, 0.1, 3]], cam: {z: [1.06, 1.16], p: [[0.42, 0.45], [0.4, 0.48]]}, glints: {pts: [[0.10, 0.27], [0.14, 0.237], [0.195, 0.21], [0.262, 0.185], [0.337, 0.163], [0.428, 0.147], [0.522, 0.137], [0.618, 0.148], [0.708, 0.165], [0.785, 0.188], [0.85, 0.215], [0.905, 0.243], [0.95, 0.273]], start: 0.1, step: 0.2, r: 0.045}, fx: ['stars', 'mist']},
    slam: {text: 'एक रात भी नहीं', at: 1.4}},
{t: 6.4, in: 'fade', key: {...P('k09_firstnight'), flames: [[0.85, 0.56, 0.035, 0.06]], faces: [{eyes: [0.4, 0.23, 0.44, 0.25], noBlink: true, head: [0.42, 0.245, 0.045, 0.04], tilt: [[0, 0], [2.2, -4], [4.4, -3]]}], breath: [[0.4, 0.75, 0.12], [0.6, 0.85, 0.12]], flow: [[0.55, 0.15, 0.2, 0.12, 3]], lamps: [[0.85, 0.55, 150]],
    cam: {z: [1.06, 1.16], p: [[0.6, 0.42], [0.6, 0.44]]}, fx: ['fireflies', 'mist']}},
{t: 10.8, in: 'leak', key: {...P('k04_urmila'), faces: [{eyes: [0.295, 0.222, 0.48, 0.282], closed: BL + 'k04.png', seed: 2, head: [0.4, 0.27, 0.12, 0.12], tilt: [[0, 0], [1.9, -2.5]], brow: [[0, 0.4], [1.9, 0.1]], mouth: [0.425, 0.31, 0.05], smile: [[0, -0.1], [1.9, 0.35]]}], flames: [[0.6, 0.628, 0.018, 0.05]], wind: 1.2, flow: [[0.21, 0.55, 0.07, 0.25, 5], [0.16, 0.32, 0.07, 0.12, 4], [0.3, 0.92, 0.25, 0.1, 4]], breath: [[0.45, 0.55, 0.12]], lamps: [[0.6, 0.6, 120]],
    cam: {z: [1.1, 1.18], p: [[0.42, 0.3], [0.42, 0.29]]}, fx: ['dust']}, label: {text: 'उर्मिला', sub: 'सीता की छोटी बहन', at: 1.3, dur: 3}},
{t: 12.7, in: 'fade', key: {...P('k05_sisters'), faces: [{eyes: [0.318, 0.208, 0.446, 0.27], closed: BL + 'k05.png', seed: 4, head: [0.38, 0.24, 0.1, 0.1], bob: 1.8, brow: [[0, 0.2], [1.4, 0.5]], mouth: [0.365, 0.285, 0.06], smile: [[0, 0.3], [1.4, 0.6]]},
    {eyes: [0.54, 0.204, 0.676, 0.262], head: [0.62, 0.24, 0.11, 0.11], bob: -2.2, brow: [[0, 0.3], [1.4, 0.6]], mouth: [0.625, 0.292, 0.08], smile: [[0, 0.4], [1.4, 0.7]]}], flow: [[0.17, 0.5, 0.06, 0.25, 4], [0.82, 0.45, 0.06, 0.2, 4]], cam: {z: [1.06, 1.14], p: [[0.5, 0.33], [0.5, 0.31]]}, fx: ['petals', 'rays'], focus: [80, 0]}},
{t: 14.2, in: 'fade', key: {...RD('r04_couple'), faces: [{eyes: [0.44, 0.222, 0.522, 0.26], closed: BL + 'r04.png', seed: 5, head: [0.45, 0.21, 0.1, 0.1], tilt: [[0, 0], [1.4, 2.5]], brow: [[0, 0.1], [1.2, 0.4]], mouth: [0.455, 0.305, 0.05], smile: [[0, 0], [1.2, 0.5]]},
    {eyes: [0.612, 0.294, 0.712, 0.344], head: [0.67, 0.33, 0.08, 0.08], tilt: [[0, 0], [1.4, -2.5]], brow: [[0, 0.5], [1.2, 0.2]]}], flow: [[0.7, 0.6, 0.12, 0.25, 4]], breath: [[0.35, 0.5, 0.12]], lamps: [[0.85, 0.3, 110]], cam: {z: [1.06, 1.14], p: [[0.52, 0.32], [0.54, 0.3]]}, fx: ['dust']}},
{t: 15.65, in: 'leak', key: {...P('k07_leaving'), flow: [[0.5, 0.75, 0.28, 0.15, 4]], cam: {z: [1.04, 1.14], p: [[0.5, 0.45], [0.5, 0.47]]}, fx: ['rays', 'dust'], focus: [55, 20]}},
{t: 17.9, in: 'fade', key: {...P('k08_balcony'), faces: [{eyes: [0.332, 0.258, 0.398, 0.293], closed: BL + 'k08.png', seed: 6, head: [0.36, 0.3, 0.1, 0.1], tilt: [[0, 0], [1.8, 2.5]], brow: [[0, 0.2], [1.8, 0.7]]}], wind: 1.5, flow: [[0.45, 0.33, 0.08, 0.06, 6], [0.12, 0.45, 0.1, 0.25, 6], [0.3, 0.85, 0.25, 0.15, 6]], breath: [[0.3, 0.55, 0.1]], cam: {z: [1.06, 1.14], p: [[0.38, 0.35], [0.36, 0.33]]}, fx: ['rays'], focus: [90, 10]}},
  // Nidra Devi appears: start low on Lakshman, tilt up as she forms
  {t: 19.77, in: 'black', key: {...RD('r01_reveal', 941, 1672), faces: [{eyes: [0.232, 0.527, 0.28, 0.553], closed: BL + 'r01.png', seed: 7, brow: [[0, 0], [2.0, 0], [2.8, 1], [4.5, 0.7]], mouth: [0.28, 0.556, 0.03], smile: [[0, 0], [3.0, 0.3]]}], flow: [[0.6, 0.22, 0.3, 0.18, 7], [0.5, 0.42, 0.3, 0.12, 6], [0.12, 0.82, 0.08, 0.1, 3]], breath: [[0.2, 0.85, 0.1]],
    lamps: [[0.82, 0.93, 160]], cam: {z: [1.4, 1.08], p: [[0.3, 0.8], [0.5, 0.42]], ts: [1.6, 3.6]}, fx: ['stars', 'fireflies', 'mist']},
    label: {text: 'निद्रा देवी', sub: 'नींद की देवी', at: 2.2, dur: 2.6}},
  {t: CUT_W, kind: 'pose'},
  {t: 27.15, kind: 'lk'},
  {t: 30.75, kind: 'nd'},
  {t: 36.45, in: 'flash', key: {...RD('r09_flight'), flow: [[0.22, 0.17, 0.25, 0.13, 8], [0.35, 0.33, 0.3, 0.1, 6]], cam: {z: [1.04, 1.14], p: [[0.5, 0.3], [0.5, 0.36]]}, fx: ['stars', 'sleep']}, label: {text: 'अयोध्या', at: 1.0, dur: 2}},
  {t: 38.6, key: {...RD('r10_chamber'), faces: [{eyes: [0.186, 0.254, 0.226, 0.278], closed: BL + 'r10.png', seed: 13, brow: [[0, 0.9], [0.9, 0.5]], mouth: [0.236, 0.295, 0.025], smile: [[0, -0.2], [0.9, 0.2]]}], flow: [[0.8, 0.2, 0.16, 0.12, 6], [0.72, 0.62, 0.22, 0.2, 6], [0.04, 0.45, 0.04, 0.2, 3]], lamps: [[0.05, 0.86, 90], [0.09, 0.95, 80], [0.37, 0.52, 80]], cam: {z: [1.05, 1.14], p: [[0.5, 0.4], [0.45, 0.4]]}, fx: ['sleep']}},
  {t: 39.6, in: 'fade', key: {...P('k18_yes'), faces: [{eyes: [0.3, 0.33, 0.7, 0.4], noBlink: true, head: [0.5, 0.33, 0.3, 0.25], tilt: [[0, 0], [2.2, -3]], mouth: [0.5, 0.48, 0.12], smile: [[0, 0.2], [2.0, 0.7]]}], flow: [[0.1, 0.6, 0.12, 0.3, 5]], breath: [[0.5, 0.8, 0.15]], cam: {z: [1.04, 1.14], p: [[0.5, 0.4], [0.5, 0.38]]}, fx: ['sleep']}},
  {t: 42.1, in: 'fade', key: {...RD('r05_storm'), faces: [{eyes: [0.495, 0.178, 0.6, 0.207], closed: BL + 'r05.png', seed: 8, brow: [[0, -0.2], [0.65, -0.9], [2.3, -0.6]], mouth: [0.565, 0.232, 0.05], smile: [[0, -0.3]]}], flow: [[0.3, 0.3, 0.2, 0.2, 5]], breath: [[0.45, 0.45, 0.12]], cam: {z: [1.04, 1.14], p: [[0.5, 0.4], [0.5, 0.35]]}, fx: ['rain'], flashes: [0.6, 1.9]}},
  {t: 44.4, in: 'fade', key: {...P('k20_sleep'), flow: [[0.12, 0.3, 0.14, 0.3, 4]], breath: [[0.45, 0.6, 0.12]], lamps: [[0.55, 0.12, 90], [0.25, 0.92, 90]], cam: {z: [1.05, 1.15], p: [[0.48, 0.5], [0.46, 0.5]]}, fx: ['petals', 'sleep']}},
  {t: 48.4, in: 'black', key: {...P('k21_lanka'), flow: [[0.3, 0.25, 0.15, 0.1, 6], [0.5, 0.95, 0.5, 0.06, 4]], cam: {z: [1.04, 1.14], p: [[0.48, 0.4], [0.46, 0.34]]}, fx: ['embers'], flashes: [0.3, 1.1]}, label: {text: 'लंका', at: 0.3, dur: 1.4}},
  {t: 49.8, key: {...P('k22_indrajit'), faces: [{eyes: [0.53, 0.178, 0.778, 0.246], closed: BL + 'k22.png', seed: 9, head: [0.62, 0.24, 0.28, 0.2], tilt: [[0, 0], [1.2, -2], [4.0, 1.5]], brow: [[0, 0.3], [1.0, 0.8], [3.8, -0.4], [6.1, -0.8]], mouth: [0.67, 0.268, 0.12], smile: [[0, 0.3], [1.4, 0.9], [3.8, 0.2]]}], flow: [[0.18, 0.35, 0.15, 0.2, 4], [0.2, 0.75, 0.2, 0.15, 4]], cam: {z: [1.02, 1.16], p: [[0.5, 0.3], [0.5, 0.3]]}, flashes: [1.5, 4.2]},
    label: {text: 'इंद्रजीत', sub: 'रावण का बेटा', at: 0.3, dur: 1.9}, slam: {text: 'सोया न हो', sub: 'जो चौदह साल तक', at: 3.85, color: '#ffd84a'}},
  {t: 55.95, in: 'flash', key: {...RD('r06_bow'), faces: [{eyes: [0.36, 0.225, 0.47, 0.251], closed: BL + 'r06.png', seed: 10, noBlink: false, brow: [[0, -0.5], [1.1, -1], [1.4, 0.2]], mouth: [0.43, 0.274, 0.055], smile: [[0, -0.3], [1.4, 0.2]]}], flow: [[0.75, 0.62, 0.25, 0.2, 6], [0.2, 0.85, 0.2, 0.15, 4]], cam: {z: [1.06, 1.16], p: [[0.5, 0.4], [0.55, 0.38]]}, fx: ['embers', 'dust'],
    arrow: {at: 1.25, from: [960, 260], to: [1700, -150]}, flashes: [1.25]}},
  {t: 58.2, key: {...RD('r07_power'), faces: [{eyes: [0.305, 0.499, 0.395, 0.523], closed: BL + 'r07.png', seed: 11, brow: [[0, -0.6], [2.0, 0.3]], mouth: [0.37, 0.533, 0.045], smile: [[0, -0.2], [2.2, 0.4]]}], flow: [[0.15, 0.2, 0.18, 0.18, 5], [0.85, 0.22, 0.15, 0.15, 4], [0.12, 0.85, 0.15, 0.12, 6]], cam: {z: [1.02, 1.1], p: [[0.5, 0.45], [0.5, 0.4]]}, fx: ['gold', 'sleep']},
    slam: {text: 'उर्मिला की', sub: 'उसके पीछे की ताक़त', at: 2.25, color: '#ffd84a'}},
  {t: 62.35, in: 'fade', key: {...P('k25_wake'), faces: [{eyes: [0.393, 0.225, 0.56, 0.263], closed: BL + 'k25.png', seed: 14, head: [0.48, 0.25, 0.13, 0.12], tilt: [[2.7, 2.5], [3.6, -1.5]], open: [2.7, 3.1], brow: [[2.6, -0.2], [3.5, 0.7]], mouth: [0.505, 0.297, 0.055], smile: [[3.0, 0], [3.8, 0.45]]}], flow: [[0.08, 0.3, 0.1, 0.3, 4], [0.32, 0.55, 0.06, 0.2, 3]], breath: [[0.45, 0.55, 0.1]], cam: {z: [1.04, 1.12], p: [[0.5, 0.45], [0.48, 0.35]]}, fx: ['rays', 'dust'], focus: [75, 10]}},
  {t: 66.12, in: 'fade', key: {...RD('r08_hero'), faces: [{eyes: [0.416, 0.129, 0.49, 0.15], closed: BL + 'r08.png', seed: 12, brow: [[0, 0.2], [1.5, -0.3]], mouth: [0.466, 0.163, 0.04], smile: [[0, 0.1], [2.0, 0.5]]}], flow: [[0.78, 0.6, 0.16, 0.18, 7], [0.35, 0.72, 0.2, 0.14, 4], [0.2, 0.14, 0.06, 0.06, 2]], cam: {z: [1.04, 1.12], p: [[0.5, 0.35], [0.5, 0.33]]}, fx: ['rays', 'dust'], focus: [60, 50]}},
  {t: 69.0, in: 'fade', key: {...P('k27_alone'), flow: [[0.6, 0.83, 0.05, 0.08, 2]], lamps: [[0.65, 0.88, 70]], cam: {z: [1.0, 1.22], p: [[0.5, 0.5], [0.6, 0.78]]}, fx: ['dust']}},
  {t: 73.1, in: 'black', kind: 'title'},
];
const END = 75.7; // v1 seconds
export const END2 = Math.ceil(toNew(END) * 10) / 10;

// captions: Hindi (Devanagari) from script_v2.md, timed to the v2 voice (seconds in v2 time, LEAD included);
// <b> = yellow, '' hides under a slam
const CAPS: [number, string][] = [
  [1.0, 'चौदह साल के <b>वनवास</b> में'], [2.81, '<b>लक्ष्मण</b>'], [3.33, 'एक बार भी <b>नहीं सोए</b>'],
  [4.89, ''], [6.41, 'पर <b>नींद</b> यूँ ही'], [7.09, 'ग़ायब नहीं हो जाती'],
  [8.57, 'किसी को तो वो'], [9.3, 'नींद <b>ढोनी</b> थी'], [10.39, 'उनका नाम था'],
  [11.61, '<b>उर्मिला</b>'], [12.97, 'सीता की <b>छोटी बहन</b>'], [14.17, 'और लक्ष्मण की <b>पत्नी</b>'],
  [16.17, 'जब लक्ष्मण, <b>राम</b> के साथ'], [17.81, 'वन को चले'], [18.63, '<b>उर्मिला</b> पीछे रह गई'],
  [20.87, 'कहते हैं'], [21.35, 'वनवास की <b>पहली रात</b>'], [22.55, '<b>निद्रा देवी</b>'],
  [23.47, 'यानी <b>नींद की देवी</b>'], [24.59, 'लक्ष्मण के पास आईं'], [26.55, 'लक्ष्मण ने <b>हाथ जोड़े</b>'],
  [28.23, 'मुझे <b>चौदह साल</b> के लिए'], [29.31, 'छोड़ दीजिए'], [30.29, 'मुझे अपने <b>भाई की रक्षा</b>'],
  [31.69, 'करनी है'], [32.61, 'नींद <b>टाली नहीं</b> जा सकती'], [34.97, 'देवी बोलीं'],
  [36.13, 'बस <b>किसी और को</b>'], [36.91, 'सौंपी जा सकती है'], [38.85, 'तो निद्रा देवी'],
  [39.9, '<b>अयोध्या</b> पहुँचीं'], [40.69, 'उर्मिला के पास'], [42.37, 'और <b>उर्मिला</b> ने'],
  [43.31, '<b>हाँ</b> कर दी'], [44.81, 'जब तक लक्ष्मण'], [45.55, 'वन में <b>पहरा</b> देते रहे'],
  [46.79, '<b>उर्मिला</b> महल में'], [47.89, '<b>सोती रही</b>'], [48.91, '<b>दोनों</b> के हिस्से की'],
  [49.67, 'नींद'], [50.69, '<b>लंका</b> में'], [51.33, 'रावण के बेटे <b>इंद्रजीत</b> को'],
  [52.65, 'एक <b>वरदान</b> मिला हुआ था'], [54.49, 'उसे सिर्फ़ वही'], [55.21, '<b>मार</b> सकता था'],
  [56.13, ''], [58.45, 'लक्ष्मण के <b>बाण</b> ने'], [59.55, 'उसे <b>मार गिराया</b>'],
  [60.86, 'बाण <b>लक्ष्मण</b> का था'], [62.45, 'पर उसके पीछे की'], [63.27, ''],
  [65.77, 'जब वनवास <b>ख़त्म</b> हुआ'], [67.51, 'तब जाकर'], [67.97, '<b>उर्मिला जागी</b>'],
  [69.07, 'सबको याद है'], [70.13, 'वो <b>भाई</b>'], [70.83, 'जो <b>कभी नहीं सोया</b>'],
  [72.41, 'पर उस <b>पत्नी</b> को'], [73.23, 'कौन <b>याद</b> करता है'], [74.47, 'जो उसके लिए'],
  [75.15, '<b>सोती रही</b>'],
  [toNew(73.1), ''],
];
const SFX: [number, string, number][] = [
  [0.2, 'lib/sfx/drone.wav', 0.3], [4.78, 'lib/sfx/stamp.wav', 0.3],
  [11.9, 'lib/sfx/swell.wav', 0.25], [21.6, 'lib/sfx/swell.wav', 0.35], [36.45, 'lib/sfx/whoosh.wav', 0.3], [42.7, 'lib/sfx/hit.wav', 0.2],
  [48.5, 'lib/sfx/hit.wav', 0.3], [53.65, 'lib/sfx/stamp.wav', 0.3], [55.95, 'lib/sfx/whoosh.wav', 0.3], [57.2, 'lib/sfx/hit.wav', 0.5],
  [60.45, 'lib/sfx/swell.wav', 0.4], [73.1, 'lib/sfx/swell.wav', 0.35],
];

const XF = 14;
const ShotView: React.FC<{s: Shot; len: number; lead: number}> = ({s, len, lead}) => {
  if (s.kind === 'pose') return <PoseWide t0={s.t} />;
  if (s.kind === 'lk') return <LkClose t0={s.t} />;
  if (s.kind === 'nd') return <NdClose t0={s.t} />;
  if (s.kind === 'title') return <Title s={{t: s.t, text: 'उर्मिला', sub: 'जो सोती रही, ताकि वो जाग सके'}} len={len} />;
  return <Key s={s.key!} len={len} t0={s.t} lead={lead} />;
};

const Fade: React.FC<{pre: number; dipIn: boolean; dipOut: boolean; len: number; children: React.ReactNode}> = ({pre, dipIn, dipOut, len, children}) => {
  const fr = useCurrentFrame();
  let o = 1;
  if (pre) o = interpolate(fr, [0, pre], [0, 1], cl);
  if (dipIn) o = Math.min(o, interpolate(fr, [0, XF], [0, 1], cl));
  if (dipOut) o = Math.min(o, interpolate(fr, [len - XF, len], [1, 0], cl));
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const UrmilaFull: React.FC = () => {
  const f = (s: number) => Math.round(s * FPS);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fonts />
      <Pictures />
      <DocCaptions cs={CAPS} end={END2} />
      <Sequence from={f(LEAD)} layout="none"><Audio src={staticFile('puppet/urmila/full/narration_v2.wav')} /></Sequence>
      <Audio src={staticFile(A + 'tanpura_bed.wav')} volume={(fr) => 0.3 * interpolate(fr, [0, 30, f(END2) - 45, f(END2)], [0, 1, 1, 0], cl)} />
      {SFX.map(([t, src, v], i) => <Sequence key={'x' + i} from={f(toNew(t))} layout="none"><Audio src={staticFile(src)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};

// the picture, played on the v1 clock re-timed to the v2 voice
const Pictures: React.FC = () => {
  const fr = useCurrentFrame();
  return <Freeze frame={Math.max(0, Math.round(toOld(fr / FPS) * FPS))}><PicturesV1 /></Freeze>;
};
const PicturesV1: React.FC = () => {
  const f = (s: number) => Math.round(s * FPS);
  return (
    <AbsoluteFill>
      {SHOTS.map((s, i) => {
        const a = f(s.t), b = f(SHOTS[i + 1]?.t ?? END);
        const next = SHOTS[i + 1];
        const preOf = (q?: Shot) => (q?.in === 'fade' || q?.in === 'leak' ? XF : q?.in === 'soft' ? 4 : 0);
        const pre = i > 0 ? preOf(s) : 0;
        const len = b - a + preOf(next);
        return (
          <Sequence key={i} from={a - pre} durationInFrames={len + pre} layout="none">
            <Fade pre={pre} dipIn={s.in === 'black'} dipOut={next?.in === 'black'} len={len + pre}>
              <ShotView s={s} len={len + pre} lead={pre / FPS} />
              {s.slam && <Slam sl={s.slam} />}
              {s.label && <Label l={s.label} len={len} />}
            </Fade>
            {s.in === 'leak' && i > 0 && <Sequence durationInFrames={XF * 2} layout="none"><Leak /></Sequence>}
            {s.in === 'flash' && i > 0 && (
              <Sequence durationInFrames={8} layout="none"><FlashIn /></Sequence>
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
// warm light leak across a cut: a soft flare sweeps over the frame (natural film-like dissolve, no camera swipe)
const Leak: React.FC = () => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [0, XF, XF * 2], [0, 0.75, 0], {...cl, easing: io});
  const x = interpolate(fr, [0, XF * 2], [-20, 120], cl);
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, background: `radial-gradient(ellipse 70% 90% at ${x}% 40%, rgba(255,214,150,0.95), rgba(255,150,70,0.45) 40%, rgba(255,120,40,0) 75%)`}} />;
};
const FlashIn: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff8e8', opacity: interpolate(fr, [0, 2, 7], [0.9, 0.6, 0], cl)}} />;
};
