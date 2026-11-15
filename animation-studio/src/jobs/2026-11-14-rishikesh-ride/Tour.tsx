// "Ride, then get down and walk" sample for one stop (14 Nov 2026), 1080x1920, silent.
//   Tour-ride (5 s): painted Tapovan road seen from the auto's side window, on real road only.
//   Tour-walk (9 s): on foot at Triveni Ghat, a vertical painting with living light: flames, smoke, diyas, bulbs, stars.
// The paintings are never warped. Art: public/doc/2026-11-14-rishikesh-ride/.
import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, ramp} from '../../flat/kit';
import {PlaceLabels} from './FlatRide';
import {RH as H, RW as W, camAt, speedAt} from './ride';

const D = 'doc/2026-11-14-rishikesh-ride/';
export const TOUR_RIDE_FRAMES = 150, TOUR_WALK_FRAMES = 270;

const glow = (x: number, y: number, r: number, o: number, color = '255,214,140'): React.CSSProperties => ({position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o, mixBlendMode: 'screen', background: `radial-gradient(circle, rgba(${color},0.85) 0%, rgba(${color},0.3) 35%, rgba(${color},0) 70%)`});

export const TourRide: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f), sp = speedAt(f), K = 1.72;
  const shake = (Math.sin(f * 1.9) * 1.5 + Math.sin(f * 0.83) * 1.1) * sp;
  const swing = (Math.sin(f / 8.5) * 5 + Math.sin(f / 3.3) * 1.5) * (0.25 + 0.75 * sp) - 4 * ramp(f, 0, 40, 1, 0);
  return (
    <AbsoluteFill style={{background: '#0b0d14'}}>
      <Fonts />
      <div style={{position: 'absolute', left: -cam * 0.62, top: 0, width: 2642, height: 1761}}>
        <Img src={staticFile(D + 'bg1.jpg')} style={{position: 'absolute', inset: 0, width: 2642}} />
        <div style={glow(1076 * K, 150 * K, 300 + Math.sin(f / 22) * 14, 0.55)} />
        {[0, 1, 2, 3, 4].map((i) => { const p = ((f * (0.5 + random('ch' + i) * 0.4) + i * 31) % 120) / 120, r = 26 * (0.6 + p * 1.8); return <div key={i} style={{position: 'absolute', left: 742 * K + Math.sin(p * 5 + i * 2) * 26 - r, top: 668 * K - p * 220 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,244,226,0.9), rgba(255,244,226,0) 68%)', opacity: Math.sin(p * Math.PI) * 0.22}} />; })}
      </div>
      {Array.from({length: 36}, (_, i) => { const v = 0.3 + random('ds' + i) * 0.7, x = (((random('dx' + i) * W - cam * 0.5 * v - f * v) % W) + W) % W, y = ((random('dy' + i) * 1500 - f * v * 0.3 + H * 4) % 1500) + 160, r = 2 + random('dr' + i) * 3; return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#ffe9b0', opacity: 0.1 + random('do' + i) * 0.22}} />; })}
      {[[0, 1500], [1, 2700]].map(([n, wx]) => { const x = wx - cam * 1.6; if (x < -1300 || x > W + 100) return null; return <Img key={wx} src={staticFile(`${D}fg_${n}.png`)} style={{position: 'absolute', left: x, bottom: H - 1770, filter: `blur(${1.2 + sp * 2.2}px) brightness(0.78)`}} />; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 48% 50%, rgba(0,0,0,0) 46%, rgba(10,6,3,0.42) 100%)'}} />
      <AbsoluteFill style={{transform: `translateY(${shake}px) scale(1.012)`, filter: 'brightness(0.92)'}}>
        <Img src={staticFile(D + 'garland.png')} style={{position: 'absolute', left: 38, top: 160, transformOrigin: '58px 0px', transform: `rotate(${swing}deg)`}} />
        <Img src={staticFile(D + 'auto.png')} style={{position: 'absolute', inset: 0}} />
      </AbsoluteFill>
      <PlaceLabels places={[['Tapovan', 'AUTO SE · TRIVENI GHAT KI ORE', 14, 130]]} />
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, 0, 12, 1, 0)}} />
    </AbsoluteFill>
  );
};

// positions in the 1024x1536 painting
const LAMPS: [number, number][] = [[225, 640], [540, 640], [885, 640]];
const BULBS: [number, number][] = [[580, 50], [638, 105], [710, 150], [787, 140], [855, 148], [937, 138], [27, 232], [620, 492], [672, 486], [738, 470], [815, 452], [883, 432], [937, 410], [985, 395]];
const DIYAS: [number, number][] = [[50, 860], [95, 822], [330, 855], [378, 828], [578, 795], [663, 802], [662, 888], [720, 865], [960, 780], [995, 810]];

export const TourWalk: React.FC = () => {
  const f = useCurrentFrame(), K = 1.25;
  // stepping down from the auto and a few steps forward, then standing still among the crowd
  const walking = ramp(f, 0, 20) * ramp(f, 70, 120, 1, 0);
  const step = Math.abs(Math.sin(f / 5.2)) * 5 * walking;
  const sway = Math.sin(f / 37) * 2.5 + Math.sin(f / 61) * 1.8;
  const x = -30 - ramp(f, 0, 150) * 105 - ramp(f, 150, TOUR_WALK_FRAMES, 0, 22, (u) => u) + sway;
  const zoom = 1.02 + ramp(f, 0, 130) * 0.045 + (f / TOUR_WALK_FRAMES) * 0.012;
  return (
    <AbsoluteFill style={{background: '#070a14'}}>
      <Fonts />
      <div style={{position: 'absolute', left: x, top: -10 + step + Math.sin(f / 43) * 1.5, width: 1280, height: 1920, transform: `scale(${zoom})`, transformOrigin: '50% 42%'}}>
        <Img src={staticFile(D + 'walk_aarti.jpg')} style={{position: 'absolute', inset: 0, width: 1280}} />
        {Array.from({length: 22}, (_, i) => <div key={i} style={{position: 'absolute', left: (120 + random('ps' + i) * 860) * K, top: (20 + random('pt' + i) * 230) * K, width: 4, height: 4, borderRadius: 2, background: '#fff', opacity: 0.2 + 0.6 * Math.abs(Math.sin(f / (14 + random('pf' + i) * 20) + i))}} />)}
        {BULBS.map(([bx, by], i) => <div key={i} style={glow(bx * K, by * K, 34, 0.45 + 0.35 * Math.sin(f / (6 + (i % 4)) + i * 1.9))} />)}
        {/* lamp light dancing on the river */}
        {Array.from({length: 60}, (_, i) => { const d = random('wd' + i), tw = Math.max(0, Math.sin(f / (5 + random('wf' + i) * 9) + i * 2.4)); return <div key={i} style={{position: 'absolute', left: (20 + random('wx' + i) * 980) * K + Math.sin(f / 30 + i) * 5, top: (690 + d * 250) * K, width: 12 + d * 36, height: 2.5 + d * 2.5, borderRadius: 3, background: '#ffc777', opacity: tw * tw * 0.7, mixBlendMode: 'screen'}} />; })}
        {DIYAS.map(([dx, dy], i) => <div key={i} style={glow(dx * K + Math.sin(f / 40 + i) * 3, dy * K, 36, 0.4 + 0.3 * Math.sin(f / 3.3 + i * 2), '255,200,110')} />)}
        {LAMPS.map(([lx, ly], i) => (
          <React.Fragment key={i}>
            <div style={glow(lx * K, ly * K, 190 * (1 + 0.1 * Math.sin(f / 2.3 + i * 4) + 0.07 * Math.sin(f / 1.3 + i)), 0.6 + 0.14 * Math.sin(f / 3.1 + i * 2), '255,190,96')} />
            <div style={glow(lx * K, ly * K + 6, 56, 0.5 + 0.3 * Math.sin(f / 1.7 + i * 3), '255,244,200')} />
            {[0, 1, 2, 3].map((k) => { const p = ((f * (0.45 + random('sv' + i + k) * 0.3) + k * 34 + i * 17) % 130) / 130, r = 24 * (0.6 + p * 2); return <div key={k} style={{position: 'absolute', left: lx * K + 16 + Math.sin(p * 4 + k * 2 + i) * 30 - r, top: (ly - 30) * K - p * 330 - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,232,240,0.9), rgba(236,232,240,0) 68%)', opacity: Math.sin(p * Math.PI) * 0.17}} />; })}
          </React.Fragment>
        ))}
        {Array.from({length: 28}, (_, i) => { const p = ((f * (0.45 + random('ev' + i) * 0.6) + random('ep' + i) * 260) % 260) / 260; return <div key={i} style={{position: 'absolute', left: (120 + random('ex' + i) * 800) * K + Math.sin(p * 9 + i) * 24, top: (640 - p * 380) * K, width: 5, height: 5, borderRadius: 3, background: '#ffb347', opacity: (1 - p) * 0.8, mixBlendMode: 'screen'}} />; })}
        {/* warm light breathing on the crowd's backs */}
        <div style={{position: 'absolute', left: 0, top: 1000 * K, width: 1280, height: 680, background: 'radial-gradient(ellipse at 50% 0%, rgba(255,170,80,0.5), rgba(255,170,80,0) 65%)', mixBlendMode: 'screen', opacity: 0.22 + 0.1 * Math.sin(f / 2.9) + 0.06 * Math.sin(f / 1.4)}} />
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(4,4,10,0.5) 100%)'}} />
      <PlaceLabels places={[['Triveni Ghat', 'PAIDAL · SHAAM KI GANGA AARTI', 40, 250]]} />
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, 0, 14, 1, 0) + ramp(f, TOUR_WALK_FRAMES - 16, TOUR_WALK_FRAMES - 1)}} />
    </AbsoluteFill>
  );
};
