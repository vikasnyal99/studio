import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {noise2D} from '@remotion/noise';

// POSE-STEP animation (user's idea, 23 Nov 2026): no moving limbs or mesh warps. The background stays still and the
// character changes pose in a few painted steps (ChatGPT edits of the same shot), like a motion comic / limited anime.
// Life comes from: pose swaps held a few tenths of a second, expression swaps, slow camera, and on action beats
// speed lines, a whole-frame shake, a zoom punch, a white impact flash, manga impact lines, dust bursts and a rumble.
// Pose overlays are made by scripts/posemask.py (aligned to the set's first frame, alpha only where the pose changed),
// so the background never jumps. A step with whole:true replaces the full picture instead (scene really redrawn).
// All times are seconds from the start of the composition.

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);

export type Step = {at: number; src: string; whole?: boolean; blend?: number};
export type Fx = {
  shake?: {at: number; amp: number; dur: number}[];          // px at 1080 wide; decays over dur
  rumble?: {from: number; to: number; amp: number}[];        // low continuous shake
  punch?: {at: number; amt: number}[];                        // zoom kick (0.06 = 6 %), decays in ~0.35 s
  heartbeat?: number[];                                       // soft double zoom pulse
  flash?: number[];                                           // white impact frame
  impact?: {at: number; x: number; y: number}[];              // manga focus lines towards (x, y) picture units
  dust?: {at: number; x: number; y: number; n?: number}[];    // dust/grass burst at (x, y)
  speed?: {from: number; to: number; dir: 1 | -1}[];          // horizontal speed lines; dir 1 = streaks move right
  glow?: {from: number; to: number; x: number; y: number; r: number; burst?: number}[]; // golden light from the ground
  pebbles?: {from: number; to: number; x: number; y: number; w: number}[]; // rising dust + hopping stones
};
// Blink: an eyes-closed overlay (scripts/blink-patch.py) shown for ~0.15 s at each time (fade in 0.05, hold, fade out).
// Only use it while the frame the overlay was made from is on screen.
export type Blink = {src: string; at: number[]; dur?: number};
export type Beat = {
  blinks?: Blink[];
  from: number; to: number; base: string; steps?: Step[];
  w?: number; h?: number;                                     // painting size (default 1024 x 1536)
  cam: {z: [number, number]; p: [[number, number], [number, number]]; bob?: {from: number; to: number; amp: number; period: number}};
  fx?: Fx; fadeIn?: number; fadeOut?: number;
};
export type PoseStepsProps = {beats: Beat[]; audio?: {src: string; at: number; volume?: number}[]; grain?: boolean};

const decay = (t: number, at: number, dur: number) => (t < at ? 0 : Math.exp(-((t - at) / dur) * 4) * (t - at < dur * 1.5 ? 1 : 0));

const SpeedLines: React.FC<{t: number; o: number; dir: 1 | -1; W: number; H: number}> = ({t, o, dir, W, H}) => {
  if (o <= 0.01) return null;
  const lines = Array.from({length: 46}, (_, i) => {
    const y = random('sy' + i) * H, len = 180 + random('sl' + i) * 520, sp = 2600 + random('ss' + i) * 2600;
    const x = ((random('sx' + i) * (W + len) + dir * t * sp) % (W + len) + (W + len)) % (W + len) - len;
    const th = 1.5 + random('st' + i) * 4;
    return <rect key={i} x={x} y={y} width={len} height={th} rx={th / 2} fill="white" opacity={0.18 + random('so' + i) * 0.35} />;
  });
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'screen'}}>{lines}</svg>;
};

const ImpactLines: React.FC<{age: number; cx: number; cy: number; W: number; H: number}> = ({age, cx, cy, W, H}) => {
  if (age < 0 || age > 0.42) return null;
  const o = interpolate(age, [0, 0.03, 0.42], [0, 1, 0], cl);
  const R = Math.hypot(W, H);
  const inner = interpolate(age, [0, 0.42], [R * 0.28, R * 0.36], cl);
  const rays = Array.from({length: 64}, (_, i) => {
    const a = (i / 64) * Math.PI * 2 + random('ia' + i) * 0.08;
    const r0 = inner + random('ir' + i) * R * 0.12, wdt = 0.006 + random('iw' + i) * 0.012;
    const p = (ang: number, r: number) => `${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`;
    return <polygon key={i} points={`${p(a, r0)} ${p(a - wdt, R)} ${p(a + wdt, R)}`} fill={i % 3 ? '#111' : '#fff'} opacity={0.75} />;
  });
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>{rays}</svg>;
};

const Dust: React.FC<{age: number; cx: number; cy: number; n: number; seed: string}> = ({age, cx, cy, n, seed}) => {
  if (age < 0 || age > 1.6) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = -Math.PI * (0.05 + random(seed + 'a' + i) * 0.9), v = 300 + random(seed + 'v' + i) * 900;
        const x = cx + Math.cos(a) * v * age * (1 - age * 0.3), y = cy + Math.sin(a) * v * age * 0.6 + 260 * age * age;
        const r = (18 + random(seed + 'r' + i) * 50) * (0.6 + age);
        const o = interpolate(age, [0, 0.08, 1.6], [0, 0.55, 0], cl) * (0.5 + random(seed + 'o' + i) * 0.5);
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,170,130,0.9) 0%, rgba(160,135,100,0.45) 45%, rgba(140,120,90,0) 72%)', opacity: o}} />;
      })}
    </>
  );
};

const Pebbles: React.FC<{t: number; from: number; to: number; cx: number; cy: number; w: number}> = ({t, from, to, cx, cy, w}) => {
  if (t < from || t > to + 1.2) return null;
  const items = [];
  for (let i = 0; i < 70; i++) {
    const born = from + random('pb' + i) * (to - from), age = t - born;
    if (age < 0 || age > 1.2) continue;
    const isRock = random('pk' + i) < 0.35;
    const x0 = cx + (random('px' + i) - 0.5) * w;
    const vy = isRock ? 420 + random('pv' + i) * 380 : 120 + random('pv' + i) * 160;
    const y = cy - vy * age + (isRock ? 900 * age * age : -40 * age);
    const x = x0 + (random('pd' + i) - 0.5) * 160 * age;
    const r = isRock ? 4 + random('pr' + i) * 7 : (20 + random('pr' + i) * 40) * (0.5 + age);
    const o = interpolate(age, [0, 0.1, 1.2], [0, isRock ? 0.95 : 0.4, 0], cl);
    items.push(<div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2,
      borderRadius: isRock ? '35%' : '50%', opacity: o,
      background: isRock ? '#4a3f33' : 'radial-gradient(circle, rgba(190,165,125,0.8) 0%, rgba(190,165,125,0) 70%)'}} />);
  }
  return <>{items}</>;
};

const BeatView: React.FC<{b: Beat; t: number}> = ({b, t}) => {
  const {width: W, height: H} = useVideoConfig();
  const sw = b.w ?? 1024, sh = b.h ?? 1536;
  const sc = Math.max(W / sw, H / sh), CW = sw * sc, CH = sh * sc;
  const fx = b.fx ?? {};
  const lt = t - b.from, len = b.to - b.from;
  const p = interpolate(lt, [0, len], [0, 1], {...cl, easing: io});
  let z = b.cam.z[0] + (b.cam.z[1] - b.cam.z[0]) * p;
  for (const k of fx.punch ?? []) z += k.amt * decay(t, k.at, 0.35);
  for (const hb of fx.heartbeat ?? []) z += 0.03 * decay(t, hb, 0.22) + 0.018 * decay(t, hb + 0.26, 0.22);
  let fxp = b.cam.p[0][0] + (b.cam.p[1][0] - b.cam.p[0][0]) * p;
  let fyp = b.cam.p[0][1] + (b.cam.p[1][1] - b.cam.p[0][1]) * p;
  const PW = CW * z, PH = CH * z;
  let tx = Math.min(0, Math.max(W - PW, W / 2 - fxp * PW));
  let ty = Math.min(0, Math.max(H - PH, H / 2 - fyp * PH));
  // camera bob while running (follows the step rhythm)
  if (b.cam.bob && t >= b.cam.bob.from && t <= b.cam.bob.to) ty += Math.abs(Math.sin(((t - b.cam.bob.from) / b.cam.bob.period) * Math.PI)) * -b.cam.bob.amp;
  // shake + rumble: whole frame
  let sx = 0, sy = 0, rot = 0;
  for (const s of fx.shake ?? []) { const d = decay(t, s.at, s.dur) * s.amp; sx += noise2D('sx', t * 28, s.at) * d; sy += noise2D('sy', t * 28, s.at) * d; rot += noise2D('sr', t * 20, s.at) * d * 0.02; }
  for (const r of fx.rumble ?? []) { if (t >= r.from && t <= r.to) { const e = interpolate(t, [r.from, r.from + 0.4, r.to - 0.3, r.to], [0, 1, 1, 0], cl) * r.amp; sx += noise2D('rx', t * 18, 1) * e; sy += noise2D('ry', t * 22, 2) * e; } }
  const over = 20; // extra margin so shakes never show black edges
  // steps: latest whole picture, then only the latest overlay after it
  const steps = (b.steps ?? []).filter((s) => s.at <= t).sort((a, c) => a.at - c.at);
  let wholeIdx = -1; steps.forEach((s, i) => { if (s.whole) wholeIdx = i; });
  // while the latest whole picture is still fading in, keep the previous whole picture under it (25 Nov fix: the
  // base frame used to flash through between two whole steps, e.g. Shiva-Parvati between the two deer poses)
  if (wholeIdx > 0 && t < steps[wholeIdx].at + (steps[wholeIdx].blend ?? 0.07)) {
    for (let k = wholeIdx - 1; k >= 0; k--) if (steps[k].whole) { wholeIdx = k; break; }
  }
  const visible = steps.slice(wholeIdx < 0 ? 0 : wholeIdx);
  const shown = visible.filter((s, i) => s.whole || i === visible.length - 1);
  const flash = (fx.flash ?? []).reduce((m, at) => Math.max(m, interpolate(t, [at, at + 0.02, at + 0.09, at + 0.16], [0, 1, 0.35, 0], cl)), 0);
  const speedO = (fx.speed ?? []).reduce((m, s) => Math.max(m, interpolate(t, [s.from, s.from + 0.08, s.to - 0.05, s.to + 0.12], [0, 1, 1, 0], cl)), 0);
  const speedDir = (fx.speed ?? [])[0]?.dir ?? 1;
  const toScreen = (x: number, y: number): [number, number] => [tx + x * PW + sx, ty + y * PH + sy];
  const o = interpolate(lt, [0, b.fadeIn ?? 0.001, len - (b.fadeOut ?? 0.001), len], [0, 1, 1, 0], cl);
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden', background: '#000'}}>
      <div style={{position: 'absolute', left: tx + sx - over, top: ty + sy - over, width: CW + over * 2, height: CH + over * 2,
        transform: `rotate(${rot}deg) scale(${z})`, transformOrigin: `${over}px ${over}px`}}>
        <Img src={staticFile(b.base)} style={{position: 'absolute', left: 0, top: 0, width: CW + over * 2, height: CH + over * 2}} />
        {shown.map((s, i) => {
          const so = interpolate(t, [s.at, s.at + (s.blend ?? 0.07)], [0, 1], cl);
          return <Img key={s.src + i} src={staticFile(s.src)} style={{position: 'absolute', left: 0, top: 0, width: CW + over * 2, height: CH + over * 2, opacity: so}} />;
        })}
        {(b.blinks ?? []).map((bl, i) => {
          const d = bl.dur ?? 0.15;
          const bo = bl.at.reduce((m, a) => Math.max(m, interpolate(t, [a, a + 0.05, a + d - 0.05, a + d], [0, 1, 1, 0], cl)), 0);
          return bo > 0.001 ? <Img key={'bl' + i} src={staticFile(bl.src)} style={{position: 'absolute', left: 0, top: 0, width: CW + over * 2, height: CH + over * 2, opacity: bo}} /> : null;
        })}
        {(fx.glow ?? []).map((g, i) => {
          if (t < g.from || t > g.to + 0.6) return null;
          const base = interpolate(t, [g.from, g.from + 0.8, g.to, g.to + 0.6], [0, 1, 1, 0], cl) * (0.75 + 0.25 * noise2D('gl', t * 3, i));
          const burst = g.burst ? 1.4 * decay(t, g.burst, 1.0) : 0;
          return <div key={'g' + i} style={{position: 'absolute', left: g.x * (CW + over * 2) - g.r, top: g.y * (CH + over * 2) - g.r, width: g.r * 2, height: g.r * 2,
            borderRadius: '50%', mixBlendMode: 'screen', opacity: Math.min(1, base + burst),
            background: 'radial-gradient(circle, rgba(255,214,120,0.85) 0%, rgba(255,170,60,0.35) 35%, rgba(255,150,40,0) 70%)'}} />;
        })}
      </div>
      <SpeedLines t={t} o={speedO} dir={speedDir} W={W} H={H} />
      {(fx.dust ?? []).map((d, i) => { const [x, y] = toScreen(d.x, d.y); return <Dust key={'d' + i} age={t - d.at} cx={x} cy={y} n={d.n ?? 26} seed={'d' + i} />; })}
      {(fx.pebbles ?? []).map((pb, i) => { const [x, y] = toScreen(pb.x, pb.y); return <Pebbles key={'p' + i} t={t} from={pb.from} to={pb.to} cx={x} cy={y} w={pb.w * PW} />; })}
      {(fx.impact ?? []).map((im, i) => { const [x, y] = toScreen(im.x, im.y); return <ImpactLines key={'i' + i} age={t - im.at} cx={x} cy={y} W={W} H={H} />; })}
      {flash > 0.01 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
    </AbsoluteFill>
  );
};

export const PoseSteps: React.FC<PoseStepsProps> = ({beats, audio = [], grain = true}) => {
  const fr = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = fr / fps;
  const active = beats.filter((b) => t >= b.from && t < b.to);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {active.map((b, i) => <BeatView key={i} b={b} t={t} />)}
      {/* vignette + film grain: same finish as the Urmila / Barbarik look */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
      {grain && (
        <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay'}}>
          <filter id="pgrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={fr % 24} /><feColorMatrix type="saturate" values="0" /></filter>
          <rect width="100%" height="100%" filter="url(#pgrain)" />
        </svg>
      )}
      {audio.map((a, i) => <Sequence key={'a' + i} from={Math.round(a.at * fps)} layout="none"><Audio src={staticFile(a.src)} volume={a.volume ?? 1} /></Sequence>)}
    </AbsoluteFill>
  );
};
