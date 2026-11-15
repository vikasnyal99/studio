// CITY TOUR engine (city-tour skill, 14 Nov 2026): one painted scene of an animated city tour, 1080x1920, silent.
//   kind "walk": on foot inside a PORTRAIT painting (1024x1536, shown 1280x1920): step-bob, slow push or drift,
//                living light drawn on top. The painting itself is never warped (user rule: no mesh motion on stills).
//   kind "ride": side window of an auto-rickshaw: a LANDSCAPE painting (1536x1024, shown 2642x1761) slides past,
//                painted roadside objects rush by, the painted auto frame sits on top with a swinging garland.
// Props: {spec: TourSceneSpec, art: "doc/<video>/"}. Specs live in jobs/<video>/tour.json; the driver is scripts/tour.py.
// fx coordinates are pixels of the ORIGINAL painting. Shared props (auto frame, garland, roadside objects): public/tour/.
import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, ramp} from '../flat/kit';

const RW = 1080, RH = 1920;
/** footfall clock shared with the sound (scripts/tour_sound.py): a step whenever sin(f/STEP) crosses zero */
export const STEP = 5.2;

export type Fx =
  | {t: 'glow'; x: number; y: number; r: number; o?: number; color?: string; flick?: number; seed?: number}
  | {t: 'smoke'; x: number; y: number; rise?: number; size?: number; n?: number; o?: number; seed: string}
  | {t: 'sparkle'; x0: number; x1: number; y0: number; y1: number; n: number; color?: string; seed: string; drift?: number}
  | {t: 'embers'; x0: number; x1: number; y: number; rise: number; n: number}
  | {t: 'stars'; x0: number; x1: number; y0: number; y1: number; n: number}
  | {t: 'rays'; x: number; y: number; w: number; h: number; angle: number; o?: number}
  | {t: 'leaves'; n: number}
  | {t: 'petals'; n: number} // falling marigold petals / confetti
  | {t: 'rain'; n: number}
  | {t: 'birds'; n: number; y: number; dir: -1 | 1; speed?: number; size?: number; circle?: boolean; x?: number}
  | {t: 'butterfly'; x: number; y: number}
  | {t: 'pigeons'; x: number; y: number; n: number} // a flock lifting off
  | {t: 'warm'; y: number; h: number; o?: number};

export type TourSceneSpec = {
  id: string; kind: 'walk' | 'ride'; img: string; frames: number; label: [string, string];
  // walk
  motion?: 'arrive' | 'forward'; vp?: [number, number]; dx?: number; grade?: string;
  // ride
  fg?: number[]; night?: number; start?: number;
  fx: Fx[];
  [k: string]: unknown; // sound, music, hop ... are read by the driver, not here
};

const glowCss = (x: number, y: number, r: number, o: number, color = '255,214,140'): React.CSSProperties => ({position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: o, mixBlendMode: 'screen', background: `radial-gradient(circle, rgba(${color},0.85) 0%, rgba(${color},0.3) 35%, rgba(${color},0) 70%)`});

const FxLayer: React.FC<{fx: Fx[]; K: number; W: number}> = ({fx, K, W}) => {
  const f = useCurrentFrame();
  return (
    <>
      {fx.map((e, j) => {
        switch (e.t) {
          case 'glow': { const s = e.seed ?? j, fl = e.flick ?? 0; const k = 1 + fl * (0.1 * Math.sin(f / 2.3 + s * 4) + 0.07 * Math.sin(f / 1.3 + s)); return <div key={j} style={glowCss(e.x * K, e.y * K, e.r * k, (e.o ?? 0.5) * (1 + fl * 0.25 * Math.sin(f / 3.1 + s * 2)), e.color)} />; }
          case 'smoke': return <React.Fragment key={j}>{Array.from({length: e.n ?? 4}, (_, i) => { const p = ((f * (0.45 + random(e.seed + i) * 0.3) + i * (130 / (e.n ?? 4))) % 130) / 130, r = (e.size ?? 24) * (0.6 + p * 2); return <div key={i} style={{position: 'absolute', left: e.x * K + Math.sin(p * 4 + i * 2) * 28 - r, top: e.y * K - p * (e.rise ?? 300) - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, rgba(240,236,236,0.9), rgba(240,236,236,0) 68%)', opacity: Math.sin(p * Math.PI) * (e.o ?? 0.18)}} />; })}</React.Fragment>;
          case 'sparkle': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const d = random(e.seed + 'd' + i), tw = Math.max(0, Math.sin(f / (5 + random(e.seed + 'f' + i) * 9) + i * 2.4)); const x = e.x0 + ((random(e.seed + 'x' + i) * (e.x1 - e.x0) + f * (e.drift ?? 0) * (0.5 + d)) % (e.x1 - e.x0)); return <div key={i} style={{position: 'absolute', left: x * K + Math.sin(f / 30 + i) * 5, top: (e.y0 + d * (e.y1 - e.y0)) * K, width: 10 + d * 34, height: 2.5 + d * 2.5, borderRadius: 3, background: e.color ?? '#fff2cc', opacity: tw * tw * 0.75, mixBlendMode: 'screen'}} />; })}</React.Fragment>;
          case 'embers': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const p = ((f * (0.45 + random('ev' + i) * 0.6) + random('ep' + i) * 260) % 260) / 260; return <div key={i} style={{position: 'absolute', left: (e.x0 + random('ex' + i) * (e.x1 - e.x0)) * K + Math.sin(p * 9 + i) * 24, top: (e.y - p * e.rise) * K, width: 5, height: 5, borderRadius: 3, background: '#ffb347', opacity: (1 - p) * 0.8, mixBlendMode: 'screen'}} />; })}</React.Fragment>;
          case 'stars': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => <div key={i} style={{position: 'absolute', left: (e.x0 + random('ps' + i) * (e.x1 - e.x0)) * K, top: (e.y0 + random('pt' + i) * (e.y1 - e.y0)) * K, width: 4, height: 4, borderRadius: 2, background: '#fff', opacity: 0.2 + 0.6 * Math.abs(Math.sin(f / (14 + random('pf' + i) * 20) + i))}} />)}</React.Fragment>;
          case 'rays': return <div key={j} style={{position: 'absolute', left: e.x * K, top: e.y * K, width: e.w * K, height: e.h * K, transformOrigin: '50% 0%', transform: `rotate(${e.angle}deg)`, background: 'linear-gradient(180deg, rgba(255,236,170,0.55), rgba(255,236,170,0))', mixBlendMode: 'screen', filter: 'blur(18px)', opacity: (e.o ?? 0.35) * (0.75 + 0.25 * Math.sin(f / 37 + j))}} />;
          case 'leaves': case 'petals': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const sp = 0.8 + random('lv' + i) * 0.9, p = ((f * sp + random('lp' + i) * 600) % 600) / 600, x = random('lx' + i) * W + Math.sin(p * 12 + i) * 40, y = -40 + p * (RH / K + 80), rot = p * 900 * (i % 2 ? 1 : -1); const cols = e.t === 'leaves' ? ['#c98a2e', '#a8642a', '#d9a53a'] : ['#f08a24', '#f3b63a', '#e0562a']; return <div key={i} style={{position: 'absolute', left: x * K, top: y * K, width: e.t === 'leaves' ? 16 : 11, height: e.t === 'leaves' ? 9 : 8, borderRadius: '60% 0', background: cols[i % 3], transform: `rotate(${rot}deg) scaleX(${Math.cos(p * 30 + i)})`, opacity: 0.85}} />; })}</React.Fragment>;
          case 'rain': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const p = ((f * (14 + random('rv' + i) * 8) + random('rp' + i) * RH) % (RH + 200)) - 100; return <div key={i} style={{position: 'absolute', left: random('rx' + i) * RW, top: p, width: 2, height: 40, background: 'rgba(220,230,255,0.35)', transform: 'rotate(8deg)'}} />; })}</React.Fragment>;
          case 'birds': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const sz = (e.size ?? 1) * (0.7 + random('bs' + i) * 0.6), flap = Math.sin(f / 3.2 + i * 1.7) * 7 * sz; let x: number, y: number;
            if (e.circle) { const a = f / 90 * (i % 2 ? 1 : -1) + i * 2.4; x = (e.x ?? 512) * K + Math.cos(a) * (120 + i * 40); y = e.y * K + Math.sin(a) * (40 + i * 12); }
            else { x = (((e.dir > 0 ? 0 : RW) + e.dir * f * (e.speed ?? 2.2) * (0.8 + random('bv' + i) * 0.4) + e.dir * -i * 70) % (RW + 200) + RW + 200) % (RW + 200) - 100; y = e.y * K + (i % 3) * 26 * sz + Math.sin(f / 20 + i) * 6; }
            return <svg key={i} width={40 * sz} height={30 * sz} viewBox="-20 -15 40 30" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}><path d={`M-16 ${-flap} Q-8 -2 0 2 Q8 -2 16 ${-flap}`} fill="none" stroke="#1d1410" strokeWidth={2.6} strokeLinecap="round" /></svg>; })}</React.Fragment>;
          case 'pigeons': return <React.Fragment key={j}>{Array.from({length: e.n}, (_, i) => { const st = 20 + random('pg' + i) * 60, p = Math.max(0, f - st); const x = e.x * K + (random('px' + i) - 0.5) * 160 + p * (1.5 + random('pv' + i) * 2) * (i % 2 ? 1 : -1), y = e.y * K - p * (2.2 + random('pu' + i) * 1.5) + Math.sin(p / 6 + i) * 4, flap = p > 0 ? Math.sin(f / 1.6 + i) * 8 : 0; if (y < -60) return null; return <svg key={i} width={36} height={24} viewBox="-18 -12 36 24" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}><path d={`M-14 ${-flap} Q-6 -1 0 3 Q6 -1 14 ${-flap}`} fill="none" stroke="#3a3a44" strokeWidth={3.4} strokeLinecap="round" /><ellipse cx={0} cy={3} rx={5} ry={3.4} fill="#5a5a66" /></svg>; })}</React.Fragment>;
          case 'butterfly': { const x = e.x * K + Math.sin(f / 40) * 120 + Math.sin(f / 13) * 20, y = e.y * K + Math.sin(f / 29) * 60 + Math.cos(f / 9) * 10, w = Math.abs(Math.sin(f / 2.2)); return <svg key={j} width={40} height={30} viewBox="-20 -15 40 30" style={{position: 'absolute', left: x, top: y, overflow: 'visible'}}><g transform={`rotate(${Math.sin(f / 17) * 25})`}><ellipse cx={-7 * w} cy={-3} rx={9 * w + 1} ry={8} fill="#f2a23a" /><ellipse cx={7 * w} cy={-3} rx={9 * w + 1} ry={8} fill="#f2a23a" /><ellipse cx={-6 * w} cy={6} rx={6 * w + 1} ry={5} fill="#e07a26" /><ellipse cx={6 * w} cy={6} rx={6 * w + 1} ry={5} fill="#e07a26" /><rect x={-1.2} y={-8} width={2.4} height={17} rx={1.2} fill="#2a1a10" /></g></svg>; }
          case 'warm': return <div key={j} style={{position: 'absolute', left: 0, top: e.y * K, width: W * K, height: e.h * K, background: 'radial-gradient(ellipse at 50% 0%, rgba(255,170,80,0.5), rgba(255,170,80,0) 65%)', mixBlendMode: 'screen', opacity: (e.o ?? 0.25) + 0.1 * Math.sin(f / 2.9) + 0.06 * Math.sin(f / 1.4)}} />;
        }
        return null;
      })}
    </>
  );
};

const Motes: React.FC<{n?: number; drift?: number}> = ({n = 34, drift = 0}) => {
  const f = useCurrentFrame();
  return <>{Array.from({length: n}, (_, i) => { const v = 0.3 + random('ds' + i) * 0.7, x = (((random('dx' + i) * RW - drift * f * v - f * v * 0.6) % RW) + RW) % RW, y = ((random('dy' + i) * 1500 - f * v * 0.3 + RH * 4) % 1500) + 160, r = 2 + random('dr' + i) * 3; return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#ffe9b0', opacity: 0.08 + random('do' + i) * 0.2}} />; })}</>;
};

/** Place name, centred near the top (clear of the phone UI): small caps line, serif name, orange rule. */
const PlaceLabel: React.FC<{title: string; sub: string; from: number; to: number}> = ({title, sub, from, to}) => {
  const f = useCurrentFrame();
  const o = Math.min(ramp(f, from, from + 22), ramp(f, to - 22, to, 1, 0));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 262, textAlign: 'center', opacity: o, transform: `translateY(${(1 - ramp(f, from, from + 28)) * 16}px)`}}>
      <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 30, color: '#ffd98a', letterSpacing: 6, textShadow: '0 2px 14px rgba(0,0,0,.6)'}}>{sub}</div>
      <div style={{fontFamily: 'DMSerif', fontSize: 104, color: '#fff6e2', textShadow: '0 3px 26px rgba(0,0,0,.6)', lineHeight: 1.12}}>{title}</div>
      <div style={{width: 170 * ramp(f, from + 6, from + 40), height: 5, background: '#f08a24', margin: '14px auto 0'}} />
    </div>
  );
};

const Walk: React.FC<{spec: TourSceneSpec; art: string}> = ({spec, art}) => {
  const f = useCurrentFrame(), N = spec.frames, K = 1.25;
  const fwd = (spec.motion ?? 'arrive') === 'forward';
  const walking = fwd ? ramp(f, 0, 12) * ramp(f, N - 70, N - 20, 1, 0.25) : ramp(f, 0, 14) * ramp(f, 60, 100, 1, 0);
  const step = Math.abs(Math.sin(f / STEP)) * 6 * walking, sway = Math.sin(f / 37) * 2.5 + Math.sin(f / 61) * 1.8 + Math.sin(f / STEP / 2) * 3 * walking;
  const push = fwd ? interpolate(f, [0, N], [1.03, 1.13]) : 1.02 + ramp(f, 0, 110) * 0.045 + (f / N) * 0.012;
  const [vx, vy] = spec.vp ?? [512, 700];
  const left = RW / 2 - vx * K + (spec.dx ?? 0) * (f / N - 0.5) + sway;
  const top = Math.min(0, Math.max(RH - 1536 * K, RH * 0.42 - vy * K)) + step;
  return (
    <AbsoluteFill style={{background: '#070a14', overflow: 'hidden'}}>
      <Fonts />
      <div style={{position: 'absolute', left: Math.min(0, Math.max(RW - 1024 * K, left)), top, width: 1024 * K, height: 1536 * K, transform: `scale(${push})`, transformOrigin: `${vx * K}px ${vy * K}px`}}>
        <Img src={staticFile(art + spec.img)} style={{position: 'absolute', inset: 0, width: 1024 * K, filter: spec.grade}} />
        <FxLayer fx={spec.fx} K={K} W={1024} />
      </div>
      <Motes n={26} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 52%, rgba(4,4,10,0.45) 100%)'}} />
      <PlaceLabel title={spec.label[0]} sub={spec.label[1]} from={24} to={N - 30} />
    </AbsoluteFill>
  );
};

const Ride: React.FC<{spec: TourSceneSpec; art: string}> = ({spec, art}) => {
  const f = useCurrentFrame(), N = spec.frames, K = 1.72, VMAX = 15;
  const v = (q: number) => ramp(q, 0, 36) * ramp(q, N - 66, N - 14, 1, 0);
  let cam = 0; for (let q = 1; q <= f; q++) cam += VMAX * v(q);
  const sp = v(f), night = spec.night ?? 0;
  const shake = (Math.sin(f * 1.9) * 1.5 + Math.sin(f * 0.83) * 1.1) * sp + Math.sin(f / 3.1) * 0.35 * (1 - sp);
  const swing = (Math.sin(f / 8.5) * 5 + Math.sin(f / 3.3) * 1.5) * (0.25 + 0.75 * sp) - 4 * ramp(f, 0, 40, 1, 0) + 3.5 * ramp(f, N - 60, N - 30) * ramp(f, N - 30, N, 1, 0);
  return (
    <AbsoluteFill style={{background: '#0b0d14'}}>
      <Fonts />
      <div style={{position: 'absolute', left: -(spec.start ?? 0) - cam * 0.62, top: 0, width: 1536 * K, height: 1024 * K}}>
        <Img src={staticFile(art + spec.img)} style={{position: 'absolute', inset: 0, width: 1536 * K}} />
        <FxLayer fx={spec.fx} K={K} W={1536} />
      </div>
      <Motes n={30} drift={sp * 2} />
      {(spec.fg ?? []).map((n, i) => { const x = 1500 + i * 1300 - cam * 1.6; if (x < -1300 || x > RW + 100) return null; return <Img key={i} src={staticFile(`tour/fg_${n}.png`)} style={{position: 'absolute', left: x, bottom: RH - 1770, filter: `blur(${1.2 + sp * 2.2}px) brightness(${0.78 - 0.3 * night})`}} />; })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 48% 50%, rgba(0,0,0,0) 46%, rgba(10,6,3,0.42) 100%)'}} />
      <AbsoluteFill style={{transform: `translateY(${shake}px) scale(1.012)`, filter: `brightness(${0.92 - 0.38 * night}) saturate(${1 - 0.2 * night})`}}>
        <Img src={staticFile('tour/garland.png')} style={{position: 'absolute', left: 38, top: 160, transformOrigin: '58px 0px', transform: `rotate(${swing}deg)`}} />
        <Img src={staticFile('tour/auto.png')} style={{position: 'absolute', inset: 0}} />
      </AbsoluteFill>
      <PlaceLabel title={spec.label[0]} sub={spec.label[1]} from={18} to={N - 24} />
    </AbsoluteFill>
  );
};

export type TourProps = {spec: TourSceneSpec; art: string};
export const TourScene: React.FC<TourProps> = ({spec, art}) => (spec.kind === 'ride' ? <Ride spec={spec} art={art} /> : <Walk spec={spec} art={art} />);
export const tourMetadata: CalculateMetadataFunction<TourProps> = ({props}) => ({durationInFrames: Math.max(1, props.spec.frames)});
export const TOUR_DEMO: TourProps = {art: 'doc/2026-11-14-rishikesh-ride/', spec: {id: 'demo', kind: 'walk', img: 'walk_aarti.jpg', frames: 150, label: ['Triveni Ghat', 'DEMO'], motion: 'arrive', vp: [540, 700], fx: [{t: 'glow', x: 540, y: 640, r: 150, o: 0.6, flick: 1, color: '255,190,96'}]}};
