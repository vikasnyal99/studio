import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, CalculateMetadataFunction, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// 3D war map: REAL terrain (scripts/terrain.py: public elevation data) as a table-top model, armies of small
// figures that march over the hills, clash and break, attack arrows that lie on the ground, place pins, and a
// camera that flies. One JSON spec = one shot, same idea and the same x/y (% of the map) as the 2D War map.
//
//   node scripts/war3d.mjs <spec.json> [--still] [--deliver <video>]
//
// Troop positions are a reading of the sources, never exact: keep the "Sanketik chitran" note on.

export type W3Unit = {
  label?: string;
  color: string; // side colour (tunics, banner, label)
  kind?: 'inf' | 'cav' | 'elephant';
  n?: [number, number]; // figures: columns x rows (default 6x3)
  path: [number, number, number][]; // [t, x%, y%]
  from?: number; // appears at
  fight?: [number, number]; // jostle in place
  rout?: number; // breaks and scatters from this time
  size?: number; // figure scale (default 1)
};
export type W3Arrow = {at: number; dur?: number; pts: [number, number][]; color: string; width?: number; until?: number};
export type W3Label = {text: string; x: number; y: number; at?: number; until?: number; kind?: 'place' | 'area' | 'note'};
export type W3Cam = [number, number, number, number, number, number]; // [t, x%, y%, distance, bearing°, tilt°]
export type War3DSpec = {
  end: number;
  terrain: string; // name in public/terrain/ (made by scripts/terrain.py)
  relief?: number; // height exaggeration (default 2.4)
  cam: W3Cam[];
  title?: {text: string; sub?: string; at?: number; until?: number};
  units: W3Unit[];
  arrows?: W3Arrow[];
  labels?: W3Label[];
  clash?: [number, number, number, number?][]; // [at, x, y, until]
  caps?: [string, string, number, number?][]; // [label, line, at, until]
  note?: string;
  credit?: string;
};

const MW = 160; // map width in world units; depth = 90
const MD = 90;
const FOV = 32;
const ease = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

type Terrain = {h: Float32Array; gw: number; gh: number; scale: number; tex: THREE.Texture; meta: any};
const cache = new Map<string, Terrain>();
const loadImage = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
const useTerrain = (name: string, relief: number): Terrain | null => {
  const key = name + '@' + relief;
  const [, force] = useState(0);
  const [h] = useState(() => (cache.has(key) ? null : delayRender('terrain ' + name, {timeoutInMilliseconds: 60000})));
  useEffect(() => {
    if (cache.has(key) || h === null) return;
    (async () => {
      const meta = await (await fetch(staticFile(`terrain/${name}.json`))).json();
      const [hi, ci] = await Promise.all([loadImage(staticFile(`terrain/${name}_h.png`)), loadImage(staticFile(`terrain/${name}_c.jpg`))]);
      const c = document.createElement('canvas');
      c.width = hi.width; c.height = hi.height;
      const g = c.getContext('2d', {willReadFrequently: true})!;
      g.drawImage(hi, 0, 0);
      const px = g.getImageData(0, 0, hi.width, hi.height).data;
      const heights = new Float32Array(hi.width * hi.height);
      const span = meta.elev[1] - meta.elev[0];
      const scale = (MW / (meta.km[0] * 1000)) * relief; // metres -> world units
      for (let i = 0; i < heights.length; i++) heights[i] = (((px[i * 4] << 8) | px[i * 4 + 1]) / 65535) * span * scale;
      const tex = new THREE.Texture(ci);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      cache.set(key, {h: heights, gw: hi.width, gh: hi.height, scale, tex, meta});
      force((x) => x + 1);
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))));
    })().catch((e) => { console.error(e); continueRender(h); });
  }, [key, name, relief, h]);
  return cache.get(key) ?? null;
};
// height (world units) at map position x,y in %
const heightAt = (T: Terrain, x: number, y: number) => {
  const fx = Math.max(0, Math.min(T.gw - 1.001, (x / 100) * (T.gw - 1)));
  const fy = Math.max(0, Math.min(T.gh - 1.001, (y / 100) * (T.gh - 1)));
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const u = fx - x0, v = fy - y0;
  const i = y0 * T.gw + x0;
  return lerp(lerp(T.h[i], T.h[i + 1], u), lerp(T.h[i + T.gw], T.h[i + T.gw + 1], u), v);
};
const world = (T: Terrain, x: number, y: number, lift = 0): [number, number, number] => [(x / 100 - 0.5) * MW, heightAt(T, x, y) + lift, (y / 100 - 0.5) * MD];

// ---- camera ----
const camAt = (cam: W3Cam[], t: number): number[] => {
  if (t <= cam[0][0]) return cam[0];
  for (let i = 0; i < cam.length - 1; i++) {
    const a = cam[i], b = cam[i + 1];
    if (t <= b[0]) { const k = ease((t - a[0]) / Math.max(1e-3, b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], k)); }
  }
  return cam[cam.length - 1];
};
const cameraFor = (T: Terrain, cam: W3Cam[], t: number, aspect: number) => {
  const [, x, y, dist, bearing, tilt] = camAt(cam, t);
  const target = new THREE.Vector3(...world(T, x, y, 0));
  const b = (bearing * Math.PI) / 180, e = (tilt * Math.PI) / 180;
  // bearing 0 = camera south of the target looking north; + turns the view clockwise
  const pos = new THREE.Vector3(target.x - Math.sin(b) * Math.cos(e) * dist, target.y + Math.sin(e) * dist, target.z + Math.cos(b) * Math.cos(e) * dist);
  const c = new THREE.PerspectiveCamera(FOV, aspect, 0.5, 900);
  c.position.copy(pos);
  c.lookAt(target);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return c;
};
const SyncCamera: React.FC<{cam: THREE.PerspectiveCamera}> = ({cam}) => {
  const three = useThree();
  const c = three.camera as THREE.PerspectiveCamera;
  c.fov = cam.fov; c.near = cam.near; c.far = cam.far; c.aspect = cam.aspect;
  c.position.copy(cam.position);
  c.quaternion.copy(cam.quaternion);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return null;
};

// ---- terrain model ----
const TerrainMesh: React.FC<{T: Terrain}> = ({T}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(MW, MD, T.gw - 1, T.gh - 1);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, T.h[i]);
    g.computeVertexNormals();
    return g;
  }, [T]);
  // skirt: the cut sides of the table-top model
  const skirt = useMemo(() => {
    const pts: number[] = [];
    const idx: number[] = [];
    const base = -3.2;
    const edge: [number, number][] = [];
    const n = 160;
    for (let i = 0; i <= n; i++) edge.push([(i / n) * 100, 100]);
    for (let i = 0; i <= n; i++) edge.push([100, 100 - (i / n) * 100]);
    for (let i = 0; i <= n; i++) edge.push([100 - (i / n) * 100, 0]);
    for (let i = 0; i <= n; i++) edge.push([0, (i / n) * 100]);
    edge.forEach(([x, y], i) => {
      const [wx, wy, wz] = world(T, x, y);
      pts.push(wx, wy, wz, wx, base, wz);
      if (i < edge.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [T]);
  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial map={T.tex} roughness={1} metalness={0} /></mesh>
      <mesh geometry={skirt}><meshStandardMaterial color="#4a3526" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -3.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[MW, MD]} /><meshBasicMaterial color="#2a1e16" /></mesh>
      <mesh position={[0, -3.4, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[900, 900]} /><meshStandardMaterial color="#3a2c22" roughness={1} /></mesh>
    </group>
  );
};

// ---- armies ----
const unitAt = (u: W3Unit, t: number) => {
  const p = u.path;
  if (t <= p[0][0]) return {x: p[0][1], y: p[0][2], hx: (p[1]?.[1] ?? p[0][1] + 1) - p[0][1], hy: (p[1]?.[2] ?? p[0][2]) - p[0][2], moving: 0};
  for (let i = 0; i < p.length - 1; i++) {
    const [t0, x0, y0] = p[i];
    const [t1, x1, y1] = p[i + 1];
    if (t <= t1) {
      const raw = (t - t0) / Math.max(1e-3, t1 - t0);
      const k = ease(raw);
      const still = Math.hypot(x1 - x0, y1 - y0) < 0.01;
      // heading: keep the last real direction while standing
      let hx = x1 - x0, hy = y1 - y0;
      if (still) for (let j = i; j > 0; j--) { hx = p[j][1] - p[j - 1][1]; hy = p[j][2] - p[j - 1][2]; if (Math.hypot(hx, hy) > 0.01) break; }
      return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), hx, hy, moving: still ? 0 : Math.sin(Math.PI * raw) ** 0.5};
    }
  }
  const l = p[p.length - 1];
  let hx = 1, hy = 0;
  for (let j = p.length - 1; j > 0; j--) { hx = p[j][1] - p[j - 1][1]; hy = p[j][2] - p[j - 1][2]; if (Math.hypot(hx, hy) > 0.01) break; }
  return {x: l[1], y: l[2], hx, hy, moving: 0};
};

const figureGeos = () => {
  const paint = (g: THREE.BufferGeometry, c: string) => {
    const col = new THREE.Color(c);
    const n = g.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    return g.toNonIndexed();
  };
  const at = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };
  // foot soldier: tunic (takes the side colour) + parts with their own colours. Faces +x.
  const infTunic = mergeGeometries([paint(at(new THREE.CylinderGeometry(0.2, 0.3, 0.62, 8), 0, 0.72, 0), '#ffffff'), paint(at(new THREE.SphereGeometry(0.19, 8, 6), 0, 1.36, 0).scale(1.05, 0.7, 1.05), '#ffffff')])!;
  const infParts = mergeGeometries([
    paint(at(new THREE.CylinderGeometry(0.1, 0.09, 0.44, 6), 0, 0.22, 0.1), '#e9dcc0'), paint(at(new THREE.CylinderGeometry(0.1, 0.09, 0.44, 6), 0, 0.22, -0.1), '#e9dcc0'),
    paint(at(new THREE.SphereGeometry(0.16, 8, 6), 0, 1.18, 0), '#b97f55'),
    paint(at(new THREE.CylinderGeometry(0.018, 0.018, 1.7, 5), 0.18, 1.0, 0.26), '#5b4028'), paint(at(new THREE.ConeGeometry(0.05, 0.2, 5), 0.18, 1.94, 0.26), '#d7dbe0'),
    paint(at(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 10), 0.24, 0.8, -0.08, 0, Math.PI / 2), '#8a6a3c'),
  ])!;
  // horseman
  const cavTunic = mergeGeometries([paint(at(new THREE.CylinderGeometry(0.18, 0.26, 0.56, 8), -0.05, 1.42, 0), '#ffffff'), paint(at(new THREE.SphereGeometry(0.18, 8, 6), -0.05, 2.0, 0).scale(1.05, 0.7, 1.05), '#ffffff'), paint(at(new THREE.BoxGeometry(0.62, 0.06, 0.5), -0.05, 1.12, 0), '#ffffff')])!;
  const horse = '#6b4630';
  const cavParts = mergeGeometries([
    paint(at(new THREE.CapsuleGeometry(0.27, 0.78, 4, 8), 0, 0.84, 0, 0, Math.PI / 2), horse),
    paint(at(new THREE.CapsuleGeometry(0.13, 0.42, 4, 6), 0.62, 1.2, 0, 0, -0.6), horse), paint(at(new THREE.CapsuleGeometry(0.11, 0.26, 4, 6), 0.84, 1.42, 0, 0, -1.25), horse),
    ...[[0.42, 0.12], [0.42, -0.12], [-0.42, 0.12], [-0.42, -0.12]].map(([x, z]) => paint(at(new THREE.CylinderGeometry(0.06, 0.05, 0.62, 5), x, 0.31, z), '#4e3222')),
    paint(at(new THREE.CylinderGeometry(0.03, 0.01, 0.5, 5), -0.62, 0.74, 0, 0, 0.5), '#2c1c14'),
    paint(at(new THREE.SphereGeometry(0.15, 8, 6), -0.05, 1.84, 0), '#b97f55'),
    paint(at(new THREE.CylinderGeometry(0.018, 0.018, 1.9, 5), 0.16, 1.7, 0.26, 0, -0.25), '#5b4028'), paint(at(new THREE.ConeGeometry(0.05, 0.22, 5), 0.42, 2.66, 0.26, 0, -0.25), '#d7dbe0'),
  ])!;
  // war elephant with a howdah
  const el = '#7d7873';
  const eleTunic = mergeGeometries([paint(at(new THREE.BoxGeometry(1.0, 0.5, 0.8), -0.1, 2.25, 0), '#ffffff'), paint(at(new THREE.BoxGeometry(1.3, 0.08, 1.0), -0.1, 1.98, 0), '#ffffff')])!;
  const eleParts = mergeGeometries([
    paint(at(new THREE.CapsuleGeometry(0.62, 1.0, 4, 10), 0, 1.3, 0, 0, Math.PI / 2), el), paint(at(new THREE.SphereGeometry(0.5, 10, 8), 1.05, 1.62, 0), el),
    paint(at(new THREE.CapsuleGeometry(0.13, 0.9, 4, 6), 1.42, 0.98, 0, 0, 0.18), el),
    ...[[0.6, 0.32], [0.6, -0.32], [-0.6, 0.32], [-0.6, -0.32]].map(([x, z]) => paint(at(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 7), x, 0.45, z), '#6a6560')),
    paint(at(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 10), 0.95, 1.62, 0.46, Math.PI / 2, 0), '#8b8580'), paint(at(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 10), 0.95, 1.62, -0.46, Math.PI / 2, 0), '#8b8580'),
    paint(at(new THREE.ConeGeometry(0.05, 0.5, 5), 1.42, 1.26, 0.22, 0, -1.9), '#f1ead8'), paint(at(new THREE.ConeGeometry(0.05, 0.5, 5), 1.42, 1.26, -0.22, 0, -1.9), '#f1ead8'),
    paint(at(new THREE.SphereGeometry(0.17, 8, 6), -0.1, 2.72, 0), '#b97f55'),
  ])!;
  return {inf: [infTunic, infParts], cav: [cavTunic, cavParts], elephant: [eleTunic, eleParts]} as Record<string, THREE.BufferGeometry[]>;
};

type Fig = {pos: [number, number, number]; yaw: number; tilt: number; scale: number; color: string; alpha: number};
const Figures: React.FC<{figs: Fig[]; geos: THREE.BufferGeometry[]}> = ({figs, geos}) => {
  const [tunic, parts] = useMemo(() => {
    const mk = (g: THREE.BufferGeometry) => { const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, metalness: 0}), 1200); im.frustumCulled = false; return im; }; // figures move every frame: never cull by the first frame's bounds
    return [mk(geos[0]), mk(geos[1])];
  }, [geos]);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const white = new THREE.Color('#ffffff');
  let n = 0;
  figs.forEach((f) => {
    if (f.alpha <= 0.02 || n >= 1200) return;
    e.set(0, f.yaw, f.tilt, 'YXZ');
    q.setFromEuler(e);
    const s = f.scale * (0.3 + 0.7 * Math.min(1, f.alpha * 1.4));
    m.compose(new THREE.Vector3(...f.pos), q, new THREE.Vector3(s, s, s));
    tunic.setMatrixAt(n, m);
    parts.setMatrixAt(n, m);
    tunic.setColorAt(n, new THREE.Color(f.color));
    parts.setColorAt(n, white);
    n++;
  });
  tunic.count = n; parts.count = n;
  tunic.instanceMatrix.needsUpdate = true; parts.instanceMatrix.needsUpdate = true;
  if (tunic.instanceColor) tunic.instanceColor.needsUpdate = true;
  if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
  return (<group><primitive object={tunic} /><primitive object={parts} /></group>);
};

const SPACING = {inf: 1.05, cav: 1.9, elephant: 3.2};
const BASE = {inf: 2.0, cav: 1.8, elephant: 1.8};
const buildFigures = (T: Terrain, spec: War3DSpec, t: number) => {
  const out: Record<string, Fig[]> = {inf: [], cav: [], elephant: []};
  const banners: {pos: [number, number, number]; color: string; label?: string; alpha: number; key: number}[] = [];
  spec.units.forEach((u, ui) => {
    const from = u.from ?? 0;
    if (t < from - 0.01) return;
    const kind = u.kind ?? 'inf';
    const a = unitAt(u, t);
    const hl = Math.hypot(a.hx * MW, a.hy * MD) || 1;
    const fx = (a.hx * MW) / hl, fz = (a.hy * MD) / hl; // facing in world x/z
    const [cols, rows] = u.n ?? [6, 3];
    const sc = BASE[kind] * (u.size ?? 1);
    const sp = SPACING[kind] * sc;
    const appear = Math.min(1, (t - from) / 0.7);
    const fighting = u.fight && t >= u.fight[0] && t < u.fight[1] ? 1 : 0;
    const routT = u.rout !== undefined ? t - u.rout : -1;
    const [cx, , cz] = world(T, a.x, a.y);
    let k = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, k++) {
      const seed = ui * 97 + k;
      // formation: ranks run across the facing, files go back
      let lx = -r * sp * 1.05 + (rnd(seed, 1) - 0.5) * sp * 0.22;
      let lz = (c - (cols - 1) / 2) * sp + (rnd(seed, 2) - 0.5) * sp * 0.22;
      let tilt = 0, hop = 0, yawOff = 0, alpha = appear;
      const stepPh = t * (kind === 'cav' ? 9 : 7) + rnd(seed, 3) * 6.28;
      hop = Math.abs(Math.sin(stepPh)) * (kind === 'cav' ? 0.16 : 0.07) * a.moving * sc;
      tilt = Math.sin(stepPh) * 0.05 * a.moving;
      if (fighting) {
        const ph = t * 6 + rnd(seed, 4) * 6.28;
        lx += Math.sin(ph) * sp * 0.28 * (r === 0 ? 1.5 : 0.6);
        lz += Math.cos(ph * 0.7) * sp * 0.2;
        tilt = Math.sin(ph) * 0.2;
        hop = Math.max(0, Math.sin(ph)) * 0.1 * sc;
      }
      if (routT > 0) { // break: turn and run back, spreading out, then vanish
        const run = Math.min(routT, 3.2);
        const ang = (rnd(seed, 5) - 0.5) * 1.5;
        lx -= run * (3.4 + rnd(seed, 6) * 2.6) * Math.cos(ang) * sc;
        lz += run * (3.4 + rnd(seed, 6) * 2.6) * Math.sin(ang) * sc;
        yawOff = Math.PI + ang;
        hop = Math.abs(Math.sin(t * 11 + seed)) * 0.12 * sc;
        alpha = Math.max(0, 1 - Math.max(0, routT - 1.2) / 1.8);
      }
      const wx = cx + fx * lx - fz * lz, wz = cz + fz * lx + fx * lz;
      const mx = (wx / MW + 0.5) * 100, my = (wz / MD + 0.5) * 100;
      out[kind].push({pos: [wx, heightAt(T, mx, my) + hop, wz], yaw: Math.atan2(-fz, fx) + yawOff, tilt, scale: sc, color: u.color, alpha});
    }
    const routing = routT > 0 ? Math.max(0, 1 - routT / 1.2) : 1;
    const by = Math.max(heightAt(T, a.x, a.y), 0);
    banners.push({pos: [cx - fx * rows * sp * 0.5, by, cz - fz * rows * sp * 0.5], color: u.color, label: u.label, alpha: appear * routing, key: ui});
  });
  return {out, banners};
};

const Banner: React.FC<{pos: [number, number, number]; color: string; t: number; alpha: number; seed: number}> = ({pos, color, t, alpha, seed}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(2.6, 1.5, 10, 4), []);
  const g = useMemo(() => geo.clone(), [geo, seed]);
  const p = g.attributes.position as THREE.BufferAttribute;
  const src = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = src.getX(i) + 1.3; p.setZ(i, Math.sin(x * 2.2 - t * 5 + seed) * 0.16 * (x / 2.6)); }
  p.needsUpdate = true;
  if (alpha <= 0.02) return null;
  return (
    <group position={pos} scale={alpha}>
      <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[0.07, 0.07, 6.6, 6]} /><meshStandardMaterial color="#3a2a1c" /></mesh>
      <mesh geometry={g} position={[1.36, 5.8, 0]}><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.9} /></mesh>
    </group>
  );
};

// ---- arrows that lie on the ground ----
const GroundArrow: React.FC<{T: Terrain; a: W3Arrow; t: number}> = ({T, a, t}) => {
  const dur = a.dur ?? 1.4;
  const k = ease((t - a.at) / dur);
  const fade = a.until !== undefined ? 1 - ease((t - a.until) / 0.6) : 1;
  const curve = useMemo(() => new THREE.CatmullRomCurve3(a.pts.map(([x, y]) => new THREE.Vector3(x, 0, y)), false, 'catmullrom', 0.5), [a.pts]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  if (k <= 0 || fade <= 0) return null;
  const N = 70;
  const w = (a.width ?? 1.7) / 2;
  const head = 0.12;
  const pos: number[] = [];
  const idx: number[] = [];
  const upto = Math.max(2, Math.round(N * k));
  for (let i = 0; i <= upto; i++) {
    const u = (i / N);
    const c = curve.getPoint(u);
    const d = curve.getTangent(Math.min(0.999, u));
    const [wx, wy, wz] = world(T, c.x, c.z, 0.28);
    const dl = Math.hypot(d.x * MW, d.z * MD) || 1;
    const nx = (-d.z * MD) / dl, nz = (d.x * MW) / dl;
    const tipU = upto / N;
    const inHead = u > tipU - head * k;
    const hw = inHead ? w * 2.3 * Math.max(0, (tipU - u) / (head * k)) : w * (0.55 + 0.45 * (u / Math.max(0.01, tipU)));
    pos.push(wx + nx * hw, wy, wz + nz * hw, wx - nx * hw, wy, wz - nz * hw);
    if (i < upto) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return (
    <group>
      <mesh geometry={geo} position={[0, -0.06, 0]} frustumCulled={false}><meshBasicMaterial color="#1c120c" transparent opacity={0.45 * fade} side={THREE.DoubleSide} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>
      <mesh geometry={geo} frustumCulled={false}><meshBasicMaterial color={a.color} transparent opacity={0.92 * fade} side={THREE.DoubleSide} depthWrite={false} polygonOffset polygonOffsetFactor={-4} /></mesh>
    </group>
  );
};

// ---- dust where armies meet ----
const dustTex = (() => { let t: THREE.Texture | null = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(236,214,178,0.9)'); gr.addColorStop(0.5, 'rgba(214,186,146,0.45)'); gr.addColorStop(1, 'rgba(200,170,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); return t; }; })();
const Dust: React.FC<{T: Terrain; c: [number, number, number, number?]; t: number}> = ({T, c, t}) => {
  const [at, x, y, until = at + 4] = c;
  if (t < at || t > until + 1.2) return null;
  const [wx, wy, wz] = world(T, x, y);
  const puffs = [];
  for (let i = 0; i < 16; i++) {
    const life = 1.6;
    const born = at + (i / 16) * life;
    const age = (((t - born) % life) + life) % life;
    if (t - born < 0 || (t > until && t - age > until)) continue;
    const u = age / life;
    const a = rnd(i, 3) * 6.28;
    const r = 1.5 + rnd(i, 4) * 3.5;
    puffs.push(<sprite key={i} position={[wx + Math.cos(a) * r * (0.4 + u), wy + 0.8 + u * 3.2, wz + Math.sin(a) * r * (0.4 + u)]} scale={[2.5 + u * 5, 2.5 + u * 5, 1]}><spriteMaterial map={dustTex()} transparent opacity={0.6 * Math.sin(Math.PI * u)} depthWrite={false} /></sprite>);
  }
  return <group>{puffs}</group>;
};

// ---- 2D overlay (labels are HTML so the type stays sharp) ----
const SERIF = '"DM Serif Display", Georgia, serif';
const SANS = 'Inter, sans-serif';
const fadeIO = (t: number, at: number, until: number | undefined, d = 0.4) => Math.min(ease((t - at) / d), until === undefined ? 1 : 1 - ease((t - until) / d));

export const War3D: React.FC<{spec: War3DSpec}> = ({spec}) => {
  const {fps, width, height} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const T = useTerrain(spec.terrain, spec.relief ?? 2.4);
  const geos = useMemo(figureGeos, []);
  if (!T) return <AbsoluteFill style={{background: '#17120f'}} />;
  const cam = cameraFor(T, spec.cam, t, width / height);
  const {out, banners} = buildFigures(T, spec, t);
  const project = (x: number, y: number, lift = 0) => {
    const v = new THREE.Vector3(...world(T, x, y, lift)).project(cam);
    return {sx: (v.x * 0.5 + 0.5) * width, sy: (-v.y * 0.5 + 0.5) * height, ok: v.z < 1};
  };
  const projW = (p: [number, number, number]) => { const v = new THREE.Vector3(...p).project(cam); return {sx: (v.x * 0.5 + 0.5) * width, sy: (-v.y * 0.5 + 0.5) * height, ok: v.z < 1}; };
  // army name plates: pushed upwards when two would overlap
  const plate = new Map<number, {sx: number; sy: number; ok: boolean}>();
  [...banners].filter((b) => b.label && b.alpha > 0.05).map((b) => ({b, p: projW([b.pos[0], b.pos[1] + 8.4, b.pos[2]])})).sort((m, n) => n.p.sy - m.p.sy).forEach(({b, p}) => {
    let moved = true;
    for (let guard = 0; moved && guard < 8; guard++) {
      moved = false;
      for (const q of plate.values()) if (Math.abs(q.sx - p.sx) < 250 && Math.abs(q.sy - p.sy) < 42) { p.sy = q.sy - 44; moved = true; }
    }
    plate.set(b.key, p);
  });
  const title = spec.title;
  const tk = title ? fadeIO(t, title.at ?? 0.2, title.until ?? (title.at ?? 0.2) + 4.2, 0.6) : 0;
  return (
    <AbsoluteFill style={{background: '#17120f'}}>
      <ThreeCanvas width={width} height={height} gl={{antialias: true}} camera={{fov: FOV, near: 0.5, far: 900, position: [0, 80, 120]}}>
        <SyncCamera cam={cam} />
        <color attach="background" args={['#241b15']} />
        <fog attach="fog" args={['#2a211b', 150, 420]} />
        <hemisphereLight args={['#fff1d6', '#5a4636', 0.75]} />
        <directionalLight position={[-110, 80, -80]} intensity={2.3} color="#fff0d2" />
        <directionalLight position={[80, 40, 90]} intensity={0.35} color="#b8c8ff" />
        <TerrainMesh T={T} />
        {(spec.arrows ?? []).map((a, i) => <GroundArrow key={i} T={T} a={a} t={t} />)}
        {(['inf', 'cav', 'elephant'] as const).map((k) => <Figures key={k} figs={out[k]} geos={geos[k]} />)}
        {banners.map((b) => <Banner key={b.key} pos={b.pos} color={b.color} t={t} alpha={b.alpha} seed={b.key} />)}
        {(spec.clash ?? []).map((c, i) => <Dust key={i} T={T} c={c} t={t} />)}
      </ThreeCanvas>
      {/* soft edges */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(10,6,4,0.62) 100%)', pointerEvents: 'none'}} />
      {/* place pins and area names */}
      {(spec.labels ?? []).map((l, i) => {
        const k = fadeIO(t, l.at ?? 0, l.until);
        if (k <= 0) return null;
        const kind = l.kind ?? 'place';
        const lift = kind === 'place' ? 5.5 : 1;
        const top = project(l.x, l.y, lift);
        const foot = project(l.x, l.y, 0.2);
        if (!top.ok) return null;
        if (kind === 'area') return <div key={i} style={{position: 'absolute', left: top.sx, top: top.sy, transform: 'translate(-50%,-50%)', opacity: k * 0.8, fontFamily: SERIF, fontSize: 40, letterSpacing: 6, color: '#2b1c12', textShadow: '0 0 12px rgba(255,240,210,0.65)', whiteSpace: 'nowrap', fontStyle: 'italic'}}>{l.text}</div>;
        return (
          <React.Fragment key={i}>
            <svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, opacity: k}}>
              <line x1={foot.sx} y1={foot.sy} x2={top.sx} y2={top.sy} stroke="#1c120c" strokeWidth={3} />
              <circle cx={foot.sx} cy={foot.sy} r={7} fill={kind === 'note' ? '#ffd98a' : '#c8442b'} stroke="#1c120c" strokeWidth={3} />
            </svg>
            <div style={{position: 'absolute', left: top.sx, top: top.sy, transform: `translate(-50%,-100%) scale(${0.9 + 0.1 * k})`, opacity: k, background: kind === 'note' ? 'rgba(28,18,12,0.9)' : '#f3e6c8', color: kind === 'note' ? '#ffd98a' : '#2b1c12', border: '2.5px solid #1c120c', borderRadius: 7, padding: '5px 14px', fontFamily: SANS, fontWeight: 700, fontSize: 27, whiteSpace: 'nowrap', boxShadow: '0 5px 14px rgba(0,0,0,0.4)'}}>{l.text}</div>
          </React.Fragment>
        );
      })}
      {/* army name plates above the banners */}
      {banners.map((b) => {
        if (!b.label || b.alpha <= 0.05) return null;
        const p = plate.get(b.key)!;
        if (!p) return null;
        if (!p.ok) return null;
        return <div key={b.key} style={{position: 'absolute', left: p.sx, top: p.sy, transform: 'translate(-50%,-100%)', opacity: b.alpha, background: b.color, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 25, padding: '4px 13px', borderRadius: 6, border: '2.5px solid rgba(20,12,8,0.85)', whiteSpace: 'nowrap', textShadow: '0 1px 3px rgba(0,0,0,0.6)', boxShadow: '0 5px 14px rgba(0,0,0,0.45)'}}>{b.label}</div>;
      })}
      {title && tk > 0 && (
        <div style={{position: 'absolute', left: 80, top: height > width ? 215 : 66, opacity: tk, transform: `translateY(${(1 - tk) * -16}px)`}}>
          <div style={{fontFamily: SERIF, fontSize: 78, color: '#fff3dc', textShadow: '0 4px 22px rgba(0,0,0,0.85)', lineHeight: 1.05}}>{title.text}</div>
          {title.sub && <div style={{fontFamily: SANS, fontSize: 31, fontWeight: 600, color: '#ffd98a', marginTop: 10, letterSpacing: 2, textShadow: '0 2px 10px rgba(0,0,0,0.85)'}}>{title.sub}</div>}
        </div>
      )}
      {(spec.caps ?? []).map(([label, line, at, until], i) => {
        const k = fadeIO(t, at, until);
        if (k <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, bottom: 74, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 18}px)`}}>
            <div style={{background: 'rgba(22,14,10,0.86)', borderLeft: '8px solid #ffd98a', borderRadius: 8, padding: '14px 26px', maxWidth: 1300, fontFamily: SANS}}>
              <span style={{color: '#ffd98a', fontWeight: 800, fontSize: 28, letterSpacing: 2, marginRight: 16}}>{label}</span>
              <span style={{color: '#fff', fontSize: 34, fontWeight: 500}} dangerouslySetInnerHTML={{__html: line}} />
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', right: 34, bottom: height > width ? 340 : 24, fontFamily: SANS, fontSize: 20, color: 'rgba(255,255,255,0.72)', textAlign: 'right', textShadow: '0 1px 4px rgba(0,0,0,0.8)'}}>
        {spec.note ?? 'Sanketik chitran · sena ki sthiti anumanit'}{spec.credit ? ` · ${spec.credit}` : ''}
      </div>
    </AbsoluteFill>
  );
};

export const war3dMetadata: CalculateMetadataFunction<{spec: War3DSpec}> = ({props}) => ({durationInFrames: Math.max(1, Math.round(props.spec.end * 30))});
