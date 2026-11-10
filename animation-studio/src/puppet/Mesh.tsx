import React, {useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Smooth-bending parts (anim-director style "P", 2nd version). A part drawn as ONE piece (a whole arm from
// shoulder to fingers, a torso, hair, a full keyframe) is cut into a triangle grid and each grid point is moved,
// then the picture is redrawn triangle by triangle. No pieces, so no seams at elbows or shoulders: the bend is
// spread over `blend` pixels around each joint, like skin and cloth. Runs on the CPU (2D canvas), frame-exact.
//
//   joints: pivots in the part's own pixels, in order from the root (shoulder) to the tip (wrist). Each one turns
//           everything past it by `rot` degrees; the turn fades in over ±blend px across the joint.
//   warp:   any extra per-point offset (breathing, hair flutter, cloth wind), in part pixels.

export type Joint = {at: [number, number]; rot: number; blend?: number};
export type Warp = (x: number, y: number) => [number, number];

const cache = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  if (!cache.has(src)) {
    cache.set(src, new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = staticFile(src);
    }));
  }
  return cache.get(src)!;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Move one rest point through the joint chain (inner joints first, so the outer ones carry them).
export const bendPoint = (x: number, y: number, joints: Joint[]): [number, number] => {
  let px = x, py = y;
  for (let j = joints.length - 1; j >= 0; j--) {
    const J = joints[j];
    if (!J.rot) continue;
    const nxt = joints[j + 1]?.at ?? null;
    const prv = joints[j - 1]?.at ?? null;
    let dx: number, dy: number;
    if (nxt) { dx = nxt[0] - J.at[0]; dy = nxt[1] - J.at[1]; }
    else if (prv) { dx = J.at[0] - prv[0]; dy = J.at[1] - prv[1]; }
    else { dx = 0; dy = 1; }
    const L = Math.hypot(dx, dy) || 1;
    const s = ((x - J.at[0]) * dx + (y - J.at[1]) * dy) / L; // distance past the joint, measured on the REST point
    const bl = J.blend ?? 40;
    const w = smooth(-bl, bl, s);
    if (w <= 0) continue;
    const a = (J.rot * w * Math.PI) / 180;
    const c = Math.cos(a), sn = Math.sin(a);
    const rx = px - J.at[0], ry = py - J.at[1];
    px = J.at[0] + rx * c - ry * sn;
    py = J.at[1] + rx * sn + ry * c;
  }
  return [px, py];
};

export const MeshImg: React.FC<{
  src: string; w: number; h: number; joints?: Joint[]; warp?: Warp; cols?: number; rows?: number; margin?: number;
  style?: React.CSSProperties;
}> = ({src, w, h, joints = [], warp, cols, rows, margin, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [handle] = useState(() => delayRender('mesh ' + src));
  useLayoutEffect(() => {
    load(src).then((im) => { setImg(im); continueRender(handle); });
  }, [src, handle]);
  const m = margin ?? Math.round(Math.max(w, h) * 0.6);
  const C = cols ?? Math.max(6, Math.round(w / 24));
  const R = rows ?? Math.max(6, Math.round(h / 24));

  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv || !img) return;
    const ctx = cv.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const sx = img.naturalWidth / w, sy = img.naturalHeight / h;
    // grid: rest points P and moved points Q (part pixels)
    const P: [number, number][] = [], Q: [number, number][] = [];
    for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) {
      const x = (c / C) * w, y = (r / R) * h;
      let [qx, qy] = joints.length ? bendPoint(x, y, joints) : [x, y];
      if (warp) { const [ox, oy] = warp(x, y); qx += ox; qy += oy; }
      P.push([x, y]); Q.push([qx, qy]);
    }
    const tri = (a: number, b: number, c: number) => {
      const [x0, y0] = P[a], [x1, y1] = P[b], [x2, y2] = P[c];
      let [u0, v0] = Q[a], [u1, v1] = Q[b], [u2, v2] = Q[c];
      // grow the clip triangle by ~0.8 px so neighbours overlap and no hairline shows
      const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3;
      const grow = (u: number, v: number): [number, number] => {
        const d = Math.hypot(u - cx, v - cy) || 1;
        return [u + ((u - cx) / d) * 0.8, v + ((v - cy) / d) * 0.8];
      };
      // affine map rest -> moved
      const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
      if (!den) return;
      const a11 = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den;
      const a12 = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den;
      const a13 = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den;
      const a21 = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den;
      const a22 = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den;
      const a23 = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den;
      [u0, v0] = grow(u0, v0); [u1, v1] = grow(u1, v1); [u2, v2] = grow(u2, v2);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, m, m);
      ctx.beginPath(); ctx.moveTo(u0, v0); ctx.lineTo(u1, v1); ctx.lineTo(u2, v2); ctx.closePath(); ctx.clip();
      ctx.setTransform(a11, a21, a12, a22, a13 + m, a23 + m);
      // only the source cell around this triangle (faster than the whole image)
      const bx0 = Math.max(0, Math.min(x0, x1, x2) - 2), by0 = Math.max(0, Math.min(y0, y1, y2) - 2);
      const bx1 = Math.min(w, Math.max(x0, x1, x2) + 2), by1 = Math.min(h, Math.max(y0, y1, y2) + 2);
      ctx.drawImage(img, bx0 * sx, by0 * sy, (bx1 - bx0) * sx, (by1 - by0) * sy, bx0, by0, bx1 - bx0, by1 - by0);
      ctx.restore();
    };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const i = r * (C + 1) + c;
      tri(i, i + 1, i + C + 1);
      tri(i + 1, i + C + 2, i + C + 1);
    }
  });

  return <canvas ref={ref} width={w + 2 * m} height={h + 2 * m} style={{position: 'absolute', left: -m, top: -m, ...style}} />;
};
