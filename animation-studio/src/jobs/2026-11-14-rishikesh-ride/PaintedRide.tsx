// Rishikesh auto ride, PAINTED PANORAMA sample (14 Nov 2026). Silent, 15 s, 1080x1920.
// Three wide ChatGPT paintings slide past the auto's side window (slow dissolves between places), painted roadside
// objects rush past in front, and the painted auto frame sits on top with a swinging marigold garland.
// The paintings themselves are never warped: life comes from light, steam, sparkle, flames, diyas and the ride.
// Art: public/doc/2026-11-14-rishikesh-ride/ (made by jobs/2026-11-14-rishikesh-ride/prep_painted.py).
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, ramp} from '../../flat/kit';
import {PlaceLabels} from './FlatRide';
import {CAM_END, RH as H, RW as W, camAt, speedAt} from './ride';

const D = 'doc/2026-11-14-rishikesh-ride/';
const K = 1.72; // painting px -> screen px (1536x1024 -> 2642x1761)
const BGW = 2642, PAN = 0.62;
const X1 = 135, X2 = 270; // frames where the next place starts to dissolve in
const DISS = 42;
const off1 = (f: number) => camAt(f) * PAN;
const off2 = (f: number) => (camAt(f) - camAt(X1)) * PAN;
const off3 = (f: number) => 709 - (CAM_END - camAt(f)) * PAN; // ends with two priests in the window
const PLACES_P: [string, string, number, number][] = [['Tapovan', 'RISHIKESH', 18, 112], ['Ram Jhula', 'GANGA KE UPAR', 168, 262], ['Triveni Ghat', 'SHAAM KI GANGA AARTI', 318, 480]];

const Glow: React.FC<{x: number; y: number; r: number; color?: string; o?: number}> = ({x, y, r, color = '255,214,140', o = 1}) => (
  <div style={{position: 'absolute', left: x * K - r, top: y * K - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o, mixBlendMode: 'screen', background: `radial-gradient(circle, rgba(${color},0.85) 0%, rgba(${color},0.3) 35%, rgba(${color},0) 70%)`}} />
);
const Puffs: React.FC<{x: number; y: number; n?: number; rise?: number; size?: number; o?: number; seed: string}> = ({x, y, n = 5, rise = 220, size = 26, o = 0.22, seed}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}, (_, i) => { const p = ((f * (0.5 + random(seed + i) * 0.4) + i * (120 / n) * 1.3) % 120) / 120, r = size * (0.6 + p * 1.8); return <div key={i} style={{position: 'absolute', left: x * K + Math.sin(p * 5 + i * 2) * 26 - r, top: y * K - p * rise - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,244,226,0.9), rgba(255,244,226,0) 68%)', opacity: Math.sin(p * Math.PI) * o}} />; })}</>;
};
/** small glints on water inside a box (painting px) */
const Sparkle: React.FC<{x0: number; x1: number; y0: number; y1: number; n: number; color?: string; seed: string}> = ({x0, x1, y0, y1, n, color = '#fff2cc', seed}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}, (_, i) => { const d = random(seed + 'd' + i), tw = Math.max(0, Math.sin(f / (5 + random(seed + 'f' + i) * 9) + i * 2.4)); return <div key={i} style={{position: 'absolute', left: (x0 + random(seed + 'x' + i) * (x1 - x0)) * K + Math.sin(f / 30 + i) * 6, top: (y0 + d * (y1 - y0)) * K, width: 10 + d * 34, height: 2.5 + d * 2.5, borderRadius: 3, background: color, opacity: tw * tw * 0.75, mixBlendMode: 'screen'}} />; })}</>;
};

const LAMPS: [number, number][] = [[252, 446], [524, 446], [800, 444], [1096, 444], [1372, 440]];
const FG: [number, number][] = [[0, 1500], [1, 2500], [2, 3800], [4, 4500], [3, 5500]]; // [sprite, world x in the fast layer]

export const PaintedRide: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f), sp = speedAt(f);
  const o2 = ramp(f, X1, X1 + DISS), o3 = ramp(f, X2, X2 + DISS);
  const shake = (Math.sin(f * 1.9) * 1.5 + Math.sin(f * 0.83) * 1.1) * sp + Math.sin(f / 3.1) * 0.35 * (1 - sp);
  const swing = (Math.sin(f / 8.5) * 5 + Math.sin(f / 3.3) * 1.5) * (0.25 + 0.75 * sp) - 4 * ramp(f, 0, 40, 1, 0) + 3.5 * ramp(f, 255, 300) * ramp(f, 300, 380, 1, 0);
  const layer = (off: number, o: number): React.CSSProperties => ({position: 'absolute', left: -off, top: 0, width: BGW, height: 1761, opacity: o});
  return (
    <AbsoluteFill style={{background: '#0b0d14'}}>
      <Fonts />
      {/* 1 · Tapovan */}
      {f < X1 + DISS + 2 && (
        <div style={layer(off1(f), 1)}>
          <Img src={staticFile(D + 'bg1.jpg')} style={{position: 'absolute', inset: 0, width: BGW}} />
          <Glow x={1076} y={150} r={300 + Math.sin(f / 22) * 14} o={0.55} />
          <Puffs x={742} y={668} seed="chai" />
          {[[46, 690], [416, 700], [1340, 690]].map(([x, y], i) => <Glow key={i} x={x} y={y} r={130} o={0.14 + 0.1 * Math.sin(f / 13 + i * 2)} />)}
        </div>
      )}
      {/* 2 · Ram Jhula */}
      {o2 > 0 && f < X2 + DISS + 2 && (
        <div style={layer(off2(f), o2)}>
          <Img src={staticFile(D + 'bg2.jpg')} style={{position: 'absolute', inset: 0, width: BGW}} />
          <Glow x={954} y={268} r={280 + Math.sin(f / 20) * 12} o={0.5} />
          <Sparkle x0={180} x1={1500} y0={640} y1={880} n={70} seed="gw" />
          <Sparkle x0={700} x1={1150} y0={640} y1={900} n={40} color="#ffd9a0" seed="gs" />
          {Array.from({length: 22}, (_, i) => <Glow key={i} x={150 + i * 59} y={512 + Math.sin((i / 21) * Math.PI) * 26} r={16} o={0.35 + 0.35 * Math.sin(f / 7 + i * 1.9)} />)}
        </div>
      )}
      {/* 3 · Triveni Ghat aarti */}
      {o3 > 0 && (
        <div style={layer(off3(f), o3)}>
          <Img src={staticFile(D + 'bg3.jpg')} style={{position: 'absolute', inset: 0, width: BGW}} />
          {Array.from({length: 26}, (_, i) => <div key={i} style={{position: 'absolute', left: (420 + random('ps' + i) * 1080) * K, top: (10 + random('pt' + i) * 150) * K, width: 4, height: 4, borderRadius: 2, background: '#fff', opacity: 0.25 + 0.55 * Math.abs(Math.sin(f / (14 + random('pf' + i) * 20) + i))}} />)}
          <Sparkle x0={30} x1={1500} y0={520} y1={730} n={60} color="#ffc777" seed="tw" />
          {LAMPS.map(([x, y], i) => <React.Fragment key={i}><Glow x={x} y={y} r={150 * (1 + 0.1 * Math.sin(f / 2.3 + i * 4) + 0.07 * Math.sin(f / 1.3 + i))} color="255,190,96" o={0.62 + 0.14 * Math.sin(f / 3.1 + i * 2)} /><Glow x={x} y={y + 12} r={46} color="255,244,200" o={0.5 + 0.3 * Math.sin(f / 1.7 + i * 3)} /><Puffs x={x + 34} y={y - 30} n={4} rise={300} size={22} o={0.16} seed={'sm' + i} /></React.Fragment>)}
          {/* drifting diyas */}
          {Array.from({length: 12}, (_, i) => { const x = ((random('fx' + i) * 1500 - f * (0.25 + random('fv' + i) * 0.3) + 3000) % 1500) + 20, y = 540 + random('fy' + i) * 170 + Math.sin(f / 17 + i) * 1.5; return <React.Fragment key={i}><Glow x={x} y={y} r={30} color="255,200,110" o={0.6 + 0.3 * Math.sin(f / 3 + i)} /><div style={{position: 'absolute', left: x * K - 3, top: y * K - 3, width: 6, height: 6, borderRadius: 3, background: '#fff2c4'}} /></React.Fragment>; })}
          {/* embers rising from the lamps */}
          {Array.from({length: 30}, (_, i) => { const p = ((f * (0.45 + random('ev' + i) * 0.6) + random('ep' + i) * 260) % 260) / 260; return <div key={i} style={{position: 'absolute', left: (120 + random('ex' + i) * 1300) * K + Math.sin(p * 9 + i) * 24, top: (430 - p * 330) * K, width: 5, height: 5, borderRadius: 3, background: '#ffb347', opacity: (1 - p) * 0.8, mixBlendMode: 'screen'}} />; })}
        </div>
      )}
      {/* dust in the light, drifting against the ride */}
      {Array.from({length: 40}, (_, i) => { const v = 0.3 + random('ds' + i) * 0.7, x = (((random('dx' + i) * W - cam * 0.5 * v - f * v) % W) + W) % W, y = ((random('dy' + i) * 1500 - f * v * 0.3 + H * 4) % 1500) + 160; const r = 2 + random('dr' + i) * 3; return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#ffe9b0', opacity: 0.1 + random('do' + i) * 0.22}} />; })}
      {/* painted roadside objects, close to the auto, rushing past */}
      {FG.map(([n, wx]) => { const x = wx - cam * 1.6; if (x < -1300 || x > W + 100) return null; return <Img key={wx} src={staticFile(`${D}fg_${n}.png`)} style={{position: 'absolute', left: x, bottom: H - 1770, filter: `blur(${1.2 + sp * 2.2}px) brightness(${0.78 - 0.2 * ramp(f, 150, 300)})`}} />; })}
      {/* cool the picture a touch as night comes, and darken toward the frame */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 48% 50%, rgba(0,0,0,0) 46%, rgba(10,6,3,0.42) 100%)'}} />
      {/* painted auto frame + swinging garland */}
      <AbsoluteFill style={{transform: `translateY(${shake}px) scale(1.012)`, filter: `brightness(${0.92 - 0.4 * ramp(f, 150, 320)}) saturate(${1 - 0.25 * ramp(f, 150, 320)})`}}>
        <Img src={staticFile(D + 'garland.png')} style={{position: 'absolute', left: 38, top: 160, transformOrigin: '58px 0px', transform: `rotate(${swing}deg)`}} />
        <Img src={staticFile(D + 'auto.png')} style={{position: 'absolute', inset: 0}} />
      </AbsoluteFill>
      <PlaceLabels places={PLACES_P} />
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, 0, 14, 1, 0)}} />
    </AbsoluteFill>
  );
};
