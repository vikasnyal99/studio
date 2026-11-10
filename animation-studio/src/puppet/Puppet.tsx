import React from 'react';
import {Img, staticFile} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Joint, MeshImg, Warp} from './Mesh';

// Cut-out puppet rig (anim-director style "P"). Parts come from scripts/cut-parts.py + scripts/rig-parts.py:
// each part is a transparent PNG with its size; a Bone places a part so that its `anchor` (pixel in the part)
// sits on `at` (pixel in the PARENT part) and rotates around that anchor. Children use the parent's pixels, so
// rotating an upper arm carries the forearm and hand. z < 0 children draw behind the parent.
// Face swaps (mouth / eyes) are head-sized overlays from scripts/align-patches.py, stacked on the head.

export type PartInfo = {src: string; w: number; h: number};
export type Bone = {
  part: PartInfo;
  anchor: [number, number];
  at: [number, number];
  rot?: number; // degrees, clockwise
  scale?: number;
  flip?: boolean; // mirror the part around its anchor
  opacity?: number;
  z?: number;
  dx?: number;
  dy?: number;
  overlays?: (string | null | undefined)[]; // public paths, same size as the part
  children?: Bone[];
  filter?: string;
  extra?: React.ReactNode; // anything drawn in the part's own pixels (glows, props)
  mesh?: {joints?: Joint[]; warp?: Warp; cols?: number; rows?: number}; // draw the part bent (src/puppet/Mesh.tsx)
};

export const BoneView: React.FC<{b: Bone}> = ({b}) => {
  const [ax, ay] = b.anchor;
  const {w, h} = b.part;
  const kids = b.children ?? [];
  if ((b.opacity ?? 1) <= 0.001) return null;
  const img = (src: string, k: string) => (
    <Img key={k} src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}} />
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: b.at[0] - ax + (b.dx ?? 0),
        top: b.at[1] - ay + (b.dy ?? 0),
        width: w,
        height: h,
        transformOrigin: `${ax}px ${ay}px`,
        transform: `rotate(${b.rot ?? 0}deg) scale(${(b.flip ? -1 : 1) * (b.scale ?? 1)}, ${b.scale ?? 1})`,
        opacity: b.opacity ?? 1,
        filter: b.filter,
      }}
    >
      {kids.filter((k) => (k.z ?? 1) < 0).map((k, i) => <BoneView key={'b' + i} b={k} />)}
      {b.mesh ? <MeshImg src={b.part.src} w={w} h={h} {...b.mesh} /> : img(b.part.src, 'self')}
      {(b.overlays ?? []).filter(Boolean).map((s, i) => img(s as string, 'o' + i))}
      {b.extra}
      {kids.filter((k) => (k.z ?? 1) >= 0).map((k, i) => <BoneView key={'f' + i} b={k} />)}
    </div>
  );
};

// A whole character placed in the frame: root anchor at (x, y) in frame pixels, uniform scale, optional mirror.
export const Puppet: React.FC<{root: Bone; x: number; y: number; scale?: number; flip?: boolean; rot?: number; style?: React.CSSProperties}> = ({
  root, x, y, scale = 1, flip, rot = 0, style,
}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${flip ? -scale : scale}, ${scale}) rotate(${rot}deg)`, ...style}}>
    <BoneView b={{...root, at: [0, 0]}} />
  </div>
);

// ---- motion helpers ----
export const sway = (seed: string, t: number, amp: number, speed = 0.35) => noise2D(seed, t * speed, 0) * amp;
export const wave = (t: number, amp: number, period: number, phase = 0) => Math.sin(((t / period) + phase) * Math.PI * 2) * amp;

// Blink: returns 'closed' | 'half' | null at time t (s), every 3-5 s, deterministic per seed.
export const blinkAt = (t: number, seed = 0, slow = 1): 'closed' | 'half' | null => {
  let s = 1.1 + (seed % 7) * 0.13;
  let k = 0;
  while (s < t + 1) {
    const d = t - s;
    if (d >= 0 && d < 0.05 * slow) return 'half';
    if (d >= 0.05 * slow && d < 0.13 * slow) return 'closed';
    if (d >= 0.13 * slow && d < 0.2 * slow) return 'half';
    k++;
    s += 3 + (((k * 7 + seed * 3) % 10) / 10) * 2;
  }
  return null;
};

// Rhubarb cue list → mouth shape at time t (s). Outside [from, to) the mouth rests (X).
export type Cue = {start: number; end: number; value: string};
export const mouthAt = (cues: Cue[], t: number, from = -1e9, to = 1e9) => {
  if (t < from || t >= to) return 'X';
  const c = cues.find((q) => t >= q.start && t < q.end);
  return c ? c.value : 'X';
};

// ---- acting helpers (smoother than linear moves) ----
// Ease with anticipation and overshoot: goes a little back first, passes the target, settles.
export const act = (t: number, t0: number, t1: number, from: number, to: number, antic = 0.08, over = 0.1) => {
  if (t <= t0) return from;
  const d = to - from;
  const u = (t - t0) / (t1 - t0);
  if (u < 0.2) return from - d * antic * Math.sin((u / 0.2) * Math.PI); // small wind-up
  if (u < 1) {
    const v = (u - 0.2) / 0.8;
    const e = v * v * (3 - 2 * v);
    return from + d * (e + over * Math.sin(v * Math.PI) * v);
  }
  const s = t - t1; // settle: damped wobble after the move
  return to + d * over * 0.5 * Math.exp(-s * 6) * Math.sin(s * 14);
};
// Follow-through: the same move, a little later (hand after forearm after upper arm).
export const lag = (f: (t: number) => number, t: number, delay: number) => f(t - delay);
