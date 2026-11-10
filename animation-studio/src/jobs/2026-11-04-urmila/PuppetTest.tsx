import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Bone, Puppet, blinkAt, mouthAt, sway, wave, Cue} from '../../puppet/Puppet';
import RIG from '../../../public/puppet/urmila/rig.json';
import MOUTH from '../../../public/puppet/urmila/mouth.json';

// anim-director test: Urmila Short 19.8-40.2 s (jobs/2026-11-04-urmila/world.md). Cut-out puppets with lip sync,
// blinks, arm acting, floating hair/veils, on a living layered forest. 1080x1920, 30 fps, 612 frames.
// Times below are seconds from the span start (19.8 s in the narration).

const FPS = 30;
const U = 'puppet/urmila/';
const BGI = 'doc/2026-11-04-urmila/puppet/';
const cues = (MOUTH as {mouthCues: Cue[]}).mouthCues;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = Easing.inOut(Easing.cubic);
const k = (t: number, ts: number[], vs: number[]) => interpolate(t, ts, vs, {...cl, easing: io});
type R = Record<string, {src: string; w: number; h: number; top: number[]; bottom: number[]}>;
const L = (RIG as Record<string, R>).lakshman, LC = (RIG as Record<string, R>).lakshman_cu;
const N = (RIG as Record<string, R>).nidra, NC = (RIG as Record<string, R>).nidra_cu;
const P = (r: R, n: string) => ({src: r[n].src, w: r[n].w, h: r[n].h});
const top = (r: R, n: string) => r[n].top as [number, number];
const bot = (r: R, n: string) => r[n].bottom as [number, number];

// ---------------------------------------------------------------- background
export const Layer: React.FC<{src: string; t: number; depth: number; zoom?: number; blur?: number}> = ({src, t, depth, zoom = 1, blur = 0}) => (
  <AbsoluteFill style={{transform: `scale(${1.08 * zoom}) translate(${wave(t, 6 * depth, 14)}px, ${-t * 1.2 * depth}px)`, filter: blur ? `blur(${blur}px)` : undefined}}>
    <Img src={staticFile(BGI + src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </AbsoluteFill>
);

export const Mist: React.FC<{t: number; y: number; o?: number}> = ({t, y, o = 0.35}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{position: 'absolute', left: -400 + ((t * (14 + i * 6) + i * 500) % 1900) - 300, top: y + i * 70, width: 1100, height: 220,
        borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(170,195,220,0.55), rgba(170,195,220,0) 70%)', opacity: o, filter: 'blur(18px)'}} />
    ))}
  </AbsoluteFill>
);

export const Fireflies: React.FC<{t: number; n?: number; seed?: string}> = ({t, n = 26, seed = 'ff'}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const x = random(seed + 'x' + i) * 1080 + noise2D(seed + i, t * 0.2, 0) * 90;
      const y = 950 + random(seed + 'y' + i) * 850 + noise2D(seed + 'v' + i, t * 0.2, 1) * 70;
      const o = Math.max(0, Math.sin(t * (1.2 + random(seed + 'p' + i)) + i)) ;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: 7, height: 7, borderRadius: 9, background: '#f6f2a0', boxShadow: '0 0 14px 6px rgba(240,230,120,0.6)', opacity: o * 0.9}} />;
    })}
  </AbsoluteFill>
);

export const Fire: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => {
  const f = 0.8 + 0.2 * noise2D('fire', t * 6, 0);
  return (
    <>
      <div style={{position: 'absolute', left: x - 420 * s, top: y - 420 * s, width: 840 * s, height: 840 * s, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,160,60,0.38), rgba(255,120,40,0) 65%)', opacity: f, mixBlendMode: 'screen'}} />
      {[0, 1, 2, 3, 4].map((i) => {
        const h = (60 + 40 * Math.abs(noise2D('fl' + i, t * 5, i))) * s;
        return <div key={i} style={{position: 'absolute', left: x + (i - 2) * 14 * s - 14 * s, top: y - h, width: 28 * s, height: h,
          borderRadius: '50% 50% 40% 40% / 70% 70% 30% 30%', background: i % 2 ? 'linear-gradient(rgba(255,243,176,0),#ffb347 45%,#e8571c)' : 'linear-gradient(rgba(255,224,138,0),#ff8a2e 60%)', opacity: 0.85,
          transform: `rotate(${noise2D('fr' + i, t * 4, 0) * 12}deg)`, transformOrigin: '50% 100%', filter: 'blur(3px)', mixBlendMode: 'screen'}} />;
      })}
    </>
  );
};

export const Stars: React.FC<{t: number; cx: number; cy: number; r: number; n?: number; o?: number; seed: string; swirl?: number}> = ({t, cx, cy, r, n = 60, o = 1, seed, swirl = 0.4}) => (
  <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
    {Array.from({length: n}, (_, i) => {
      const a = random(seed + 'a' + i) * Math.PI * 2 + t * swirl * (0.5 + random(seed + 's' + i));
      const rr = r * (0.2 + 0.8 * random(seed + 'r' + i));
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i));
      const sz = 3 + random(seed + 'z' + i) * 5;
      return <div key={i} style={{position: 'absolute', left: cx + Math.cos(a) * rr, top: cy + Math.sin(a) * rr * 1.25, width: sz, height: sz, borderRadius: 9,
        background: '#e6efff', boxShadow: '0 0 10px 4px rgba(170,200,255,0.7)', opacity: o * tw}} />;
    })}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- characters
// Lakshman, wide (kneeling). namaste 0..1 = arms rise and hands join; bowDown 0..1 = bow laid down.
const lakshmanWide = (t: number, namaste: number, bowDown: number, look: number): Bone => {
  const breath = wave(t, 1, 3.6);
  const join = interpolate(namaste, [0.7, 0.85], [0, 1], cl);
  return {
    part: P(L, 'legs'), anchor: [357, 40], at: [0, 0],
    children: [{
      part: P(L, 'torso'), anchor: bot(L, 'torso'), at: [357, 40], rot: breath * 0.6 + namaste * -2, scale: 1 + breath * 0.004,
      children: [
        // far arm (viewer's right) holds the bow
        {part: P(L, 'uarm_far'), anchor: top(L, 'uarm_far'), at: [262, 180], z: -1, rot: k(namaste, [0, 0.7], [-8 + wave(t, 1.5, 4), 38]),
          children: [{part: P(L, 'farm_far'), anchor: top(L, 'farm_far'), at: bot(L, 'uarm_far'), rot: k(namaste, [0, 0.7], [-10, 112]), opacity: 1 - join,
            children: [{part: P(L, 'hand_grip'), anchor: top(L, 'hand_grip'), at: bot(L, 'farm_far'), rot: 4,
              children: [{part: P(L, 'bow'), anchor: [60, 470], at: [40, 150], z: -1, rot: k(bowDown, [0, 1], [-4, -70]), dy: bowDown * 120, opacity: 1 - interpolate(bowDown, [0.15, 0.4], [0, 1], cl)}]}]}]},
        // the bow, once let go, lies on the ground (drawn by the scene)
        {part: P(L, 'head'), anchor: [118, 300], at: [168, 112], rot: wave(t, 1.2, 5.2) + look * -9 + sway('lh', t, 2),
          children: [{part: P(L, 'hair'), anchor: top(L, 'hair'), at: [190, 110], rot: sway('lhair', t, 8, 0.5)}]},
        // near arm (viewer's left)
        {part: P(L, 'uarm_near'), anchor: top(L, 'uarm_near'), at: [96, 196], rot: k(namaste, [0, 0.7], [6 + wave(t, 1.5, 4, 0.3), -42]),
          children: [{part: P(L, 'farm_near'), anchor: top(L, 'farm_near'), at: bot(L, 'uarm_near'), rot: k(namaste, [0, 0.7], [8, -118]), opacity: 1 - join,
            children: [{part: P(L, 'hand_open'), anchor: top(L, 'hand_open'), at: bot(L, 'farm_near'), rot: -6}]}]},
        {part: P(L, 'namaste'), anchor: bot(L, 'namaste'), at: [176, 300], opacity: join, rot: wave(t, 1, 3)},
      ],
    }],
  };
};

export const lakshmanCU = (t: number, mouth: string, eyes: string | null): Bone => {
  const breath = wave(t, 1, 3.4);
  return {
    part: P(LC, 'chest'), anchor: [326, 560], at: [0, 0], scale: 1 + breath * 0.006,
    children: [
      {part: P(LC, 'head'), anchor: [229, 600], at: [322, 230], rot: sway('lch', t, 2.2, 0.5) + wave(t, 0.8, 4.6),
        overlays: [`${U}lakshman_face/${mouth}.png`, eyes ? `${U}lakshman_face/${eyes}.png` : null],
        children: [
          {part: P(LC, 'hair1'), anchor: top(LC, 'hair1'), at: [70, 250], rot: sway('h1', t, 6, 0.45), z: -1},
          {part: P(LC, 'hair2'), anchor: top(LC, 'hair2'), at: [120, 330], z: -1, rot: sway('h2', t, 9, 0.55)},
          {part: P(LC, 'hair3'), anchor: top(LC, 'hair3'), at: [150, 150], z: -1, rot: sway('h3', t, 10, 0.6)},
        ]},
      {part: P(LC, 'namaste'), anchor: [210, 470], at: [350, 640], rot: wave(t, 1.2, 3.4), dy: breath * 3},
    ],
  };
};

export const nidraWide = (t: number): Bone => {
  const hair = (n: string, at: [number, number], ph: number, amp = 7): Bone => ({part: P(N, n), anchor: top(N, n), at, z: -1, rot: wave(t, amp, 5.5, ph) + sway(n, t, 3)});
  const veil = (n: string, at: [number, number], ph: number, z = -1): Bone => ({part: P(N, n), anchor: top(N, n), at, z, rot: wave(t, 6, 6.5, ph), opacity: 0.85});
  return {
    part: P(N, 'gown'), anchor: [380, 60], at: [0, 0], rot: wave(t, 1.5, 6),
    children: [
      veil('veil1', [430, 130], 0.1), veil('veil3', [300, 300], 0.5),
      {part: P(N, 'head'), anchor: [139, 268], at: [372, 52], rot: wave(t, 2, 7, 0.2),
        children: [hair('hair1', [150, 60], 0), hair('hair2', [90, 70], 0.25), hair('hair3', [210, 80], 0.5, 9), hair('hair4', [60, 110], 0.75, 10)]},
      {part: P(N, 'uarm_a'), anchor: top(N, 'uarm_a'), at: [312, 98], rot: 14 + wave(t, 3, 6),
        children: [{part: P(N, 'farm_a'), anchor: top(N, 'farm_a'), at: bot(N, 'uarm_a'), rot: -10 + wave(t, 4, 6, 0.2),
          children: [{part: P(N, 'hand_open'), anchor: top(N, 'hand_open'), at: bot(N, 'farm_a'), rot: wave(t, 5, 6, 0.4)}]}]},
      {part: P(N, 'uarm_b'), anchor: top(N, 'uarm_b'), at: [440, 92], rot: -16 + wave(t, 3, 6, 0.5),
        children: [{part: P(N, 'farm_b'), anchor: top(N, 'farm_b'), at: bot(N, 'uarm_b'), rot: 12 + wave(t, 4, 6, 0.6)}]},
      veil('veil2', [470, 160], 0.3, 1),
    ],
  };
};

export const nidraCU = (t: number, mouth: string, eyes: string, shake: number, palm: number, orb: number): Bone => ({
  part: P(NC, 'chest'), anchor: [200, 420], at: [0, 0], rot: wave(t, 0.8, 6),
  children: [
    {part: P(NC, 'veil1'), anchor: top(NC, 'veil1'), at: [330, 130], z: -1, rot: wave(t, 5, 6.5), opacity: 0.85},
    {part: P(NC, 'head'), anchor: [212, 380], at: [198, 70], rot: wave(t, 1.2, 6.5) + shake,
      overlays: [`${U}nidra_face/${mouth}.png`, `${U}nidra_face/${eyes}.png`],
      children: [
        {part: P(NC, 'hair1'), anchor: top(NC, 'hair1'), at: [120, 60], z: -1, rot: wave(t, 6, 5.5) + sway('nh1', t, 3)},
        {part: P(NC, 'hair2'), anchor: top(NC, 'hair2'), at: [300, 70], z: -1, rot: wave(t, 7, 5.5, 0.3) + sway('nh2', t, 3)},
        {part: P(NC, 'hair3'), anchor: top(NC, 'hair3'), at: [70, 130], z: -1, rot: wave(t, 9, 5.5, 0.6)},
      ]},
    {part: P(NC, 'veil2'), anchor: top(NC, 'veil2'), at: [120, 200], rot: wave(t, 5, 6.5, 0.4), opacity: 0.8},
    {part: P(NC, 'arm_palm'), anchor: [64, 356], at: [80, 470], dy: (1 - palm) * 520, rot: (1 - palm) * 25 + wave(t, 1.5, 4), opacity: palm > 0 ? 1 : 0,
      extra: <div style={{position: 'absolute', left: 300 - 45, top: 10 - 45, width: 90, height: 90, borderRadius: '50%', opacity: orb, transform: `scale(${0.4 + orb * 0.6 + wave(t, 0.06, 1.2)})`,
        background: 'radial-gradient(circle, #ffffff, #bcd2ff 35%, rgba(120,150,255,0.6) 60%, rgba(120,150,255,0) 72%)', boxShadow: `0 0 ${40 * orb}px ${16 * orb}px rgba(150,180,255,0.7)`, mixBlendMode: 'screen'}} />},
  ],
});

// ---------------------------------------------------------------- shots
const Wide: React.FC = () => {
  const t = useCurrentFrame() / FPS; // 0 .. 7.0 (19.8-26.8)
  const appear = k(t, [2.0, 3.6], [0, 1]);
  const look = k(t, [2.2, 3.0], [0, 1]);
  const namaste = k(t, [5.5, 6.9], [0, 1]);
  const bowDown = k(t, [5.3, 6.1], [0, 1]);
  const cam = k(t, [0, 7], [1, 1.07]);
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 60%'}}>
        <Layer src="bg3_clearing.png" t={t} depth={1} />
        <Mist t={t} y={1000} o={0.32} />
        <Fire t={t} x={FIRE[0]} y={FIRE[1]} s={0.55} />
        {/* Nidra Devi: forms out of mist and stars, floats down */}
        <Stars t={t} cx={760} cy={720} r={interpolate(appear, [0, 1], [420, 260])} n={70} o={interpolate(t, [1.8, 2.4, 6, 7], [0, 1, 1, 0.6], cl)} seed="form" swirl={0.6} />
        <div style={{position: 'absolute', left: 760 - 260, top: 380, width: 520, height: 820, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.35), rgba(150,180,255,0) 70%)', opacity: appear, mixBlendMode: 'screen'}} />
        <Puppet root={nidraWide(t)} x={760} y={k(t, [2.0, 4.0], [330, 420]) + wave(t, 10, 4)} scale={0.62} style={{opacity: appear * 0.95, filter: `brightness(0.9) drop-shadow(0 0 ${20 * appear}px rgba(160,190,255,0.8)) blur(${(1 - appear) * 6}px)`}} />
        <div style={{position: 'absolute', left: 230, top: 1640, width: 420, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)'}} />
        <Puppet root={lakshmanWide(t, namaste, bowDown, look)} x={410} y={1340} scale={0.72}
          style={{filter: `brightness(0.72) saturate(0.85) hue-rotate(-6deg) drop-shadow(10px 4px 14px rgba(255,140,50,${0.25 + 0.08 * noise2D('rim', t * 5, 0)})) drop-shadow(-6px -4px ${10 + appear * 16}px rgba(140,170,255,${0.15 + appear * 0.35}))`}} />
        <Fireflies t={t} />
        <Layer src="bg4_ferns.png" t={t} depth={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45))'}} />
    </AbsoluteFill>
  );
};
export const FIRE: [number, number] = [944, 1472];

export const LakshmanClose: React.FC = () => {
  const t = useCurrentFrame() / FPS; // span 7.0 .. 14.6
  const T = t + 7.0;
  const mouth = mouthAt(cues, T, 7.0, 14.6);
  const b = blinkAt(t, 2);
  let eyes: string | null = 'eyes_plead';
  if (T > 8.6 && T < 11.6) eyes = 'eyes_right';
  if (T >= 13.3) eyes = 'eyes_angry';
  if (b === 'closed') eyes = 'eyes_closed';
  else if (b === 'half') eyes = 'eyes_half';
  const cam = k(t, [0, 7.6], [1, 1.12]);
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <Layer src="bg1_sky.png" t={t} depth={0.2} zoom={1.3} blur={6} />
      <Layer src="bg2_trees.png" t={t} depth={0.4} zoom={1.5} blur={10} />
      <div style={{position: 'absolute', right: -200, top: 200, width: 900, height: 1300, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(140,170,255,0.35), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 35%'}}>
        <Puppet root={lakshmanCU(t, mouth, eyes)} x={545} y={2150} scale={2.12} style={{filter: 'drop-shadow(14px 0 30px rgba(120,160,255,0.35))'}} />
      </AbsoluteFill>
      <Fireflies t={t} n={12} seed="ff2" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

export const NidraClose: React.FC = () => {
  const t = useCurrentFrame() / FPS; // span 14.6 .. 20.4
  const T = t + 14.6;
  const mouth = mouthAt(cues, T, 14.6, 18.2);
  const b = blinkAt(t, 5, 1.8);
  const eyes = b === 'closed' ? 'eyes_closed' : b === 'half' ? 'eyes_half' : T > 18.0 ? 'eyes_down' : 'eyes_half';
  const shake = T > 15.0 && T < 16.8 ? Math.sin((T - 15.0) * Math.PI * 2 / 0.9) * 4 : 0;
  const palm = k(T, [18.1, 19.0], [0, 1]);
  const orb = k(T, [18.8, 19.8], [0, 1]);
  const cam = k(T, [14.6, 18.1, 20.4], [1, 1.05, 1.15]);
  return (
    <AbsoluteFill style={{background: '#0b1226', overflow: 'hidden'}}>
      <Layer src="bg1_sky.png" t={t} depth={0.2} zoom={1.4} blur={8} />
      <Stars t={t} cx={540} cy={800} r={700} n={50} o={0.6} seed="bgst" swirl={0.05} />
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '42% 62%'}}>
        <div style={{position: 'absolute', left: 40, top: 160, width: 1000, height: 1200, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.4), rgba(0,0,0,0) 70%)', mixBlendMode: 'screen'}} />
        <Puppet root={nidraCU(t, mouth, eyes, shake, palm, orb)} x={560} y={1950} scale={2.15} style={{filter: 'drop-shadow(0 0 30px rgba(160,190,255,0.6))'}} />

      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

export const UrmilaPuppetTest: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={210}><Wide /></Sequence>
    <Sequence from={210} durationInFrames={228}><LakshmanClose /></Sequence>
    <Sequence from={438} durationInFrames={174}><NidraClose /></Sequence>
    <Audio src={staticFile(U + 'span.wav')} />
  </AbsoluteFill>
);
