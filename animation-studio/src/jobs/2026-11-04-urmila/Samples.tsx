import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Urmila style samples (9 s, Nidra Devi appears to Lakshman, narration 20.5-30 s).
// A: 3D-look layers that move (bg, Lakshman, Nidra Devi as separate transparent PNGs).
// B: 3D pose-to-pose (5 poses of the same shot, blended, with camera + light motion).
const D = 'doc/2026-11-04-urmila/samples/';
const FPS = 30;
const s2f = (s: number) => Math.round(s * FPS);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile(D + 'narr.wav')} />
    <Audio src={staticFile(D + 'music.wav')} volume={0.32} />
  </>
);

const Sparkles: React.FC<{n: number; cx: number; cy: number; spread: number; seed: string; from?: number; color?: string}> = ({n, cx, cy, spread, seed, from = 0, color = '#cfe0ff'}) => {
  const frame = useCurrentFrame() - from;
  if (frame < 0) return null;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      {Array.from({length: n}, (_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2, r = random(`${seed}r${i}`) * spread;
        const life = 60 + random(`${seed}l${i}`) * 90, ph = (frame + random(`${seed}p${i}`) * life) % life;
        const x = cx + Math.cos(a) * r + Math.sin((frame + i * 13) / 25) * 18;
        const y = cy + Math.sin(a) * r * 1.3 - ph * (0.6 + random(`${seed}v${i}`));
        const o = Math.sin((ph / life) * Math.PI) * Math.min(1, frame / 20);
        const s = 3 + random(`${seed}s${i}`) * 7;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: color, opacity: o, boxShadow: `0 0 ${s * 4}px ${s}px ${color}`}} />;
      })}
    </AbsoluteFill>
  );
};

const Fog: React.FC<{y: number; o: number; speed: number; seed: string; tint?: string}> = ({y, o, speed, seed, tint = '200,215,240'}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, pointerEvents: 'none'}}>
      {Array.from({length: 5}, (_, i) => {
        const x = ((random(`${seed}${i}`) * 140 + frame * speed * (0.6 + i * 0.15)) % 160) - 30;
        return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y + random(`${seed}y${i}`) * 12}%`, width: '70%', height: '22%', transform: 'translate(-50%,-50%)',
          background: `radial-gradient(closest-side, rgba(${tint},0.55), rgba(${tint},0))`, filter: 'blur(28px)'}} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- A: moving layers ----------
export const UrmilaLayers: React.FC = () => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const t = frame / FPS;
  const appear = s2f(1.3), kneel = s2f(4.7);
  // camera: wide drift, then push toward the pair
  const cam = interpolate(frame, [0, kneel, s2f(9)], [1.0, 1.08, 1.18], {...cl, easing: ease});
  const camX = interpolate(frame, [0, s2f(9)], [10, -30], cl);
  const camY = interpolate(frame, [0, s2f(9)], [0, 20], {...cl, easing: ease});
  // Nidra entrance: rise from the mist, blur -> sharp
  const ni = interpolate(frame, [appear, appear + 45], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const bob = Math.sin(t * 1.6) * 14;
  const sway = Math.sin(t * 1.1) * 1.6;
  const wave = 0.008 + Math.sin(t * 2.2) * 0.003;
  // Lakshman enters from the left at "haath jode"
  const li = interpolate(frame, [kneel - 6, kneel + 20], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const breathe = 1 + Math.sin(t * 2.4) * 0.008;
  const blueOnHim = interpolate(frame, [kneel, kneel + 60], [0.2, 0.75], cl);
  const flash = interpolate(frame, [appear - 2, appear + 4, appear + 30], [0, 0.85, 0], cl);
  const glow = 0.55 + Math.sin(t * 3) * 0.15;
  const layer = (depth: number): React.CSSProperties => ({
    position: 'absolute', inset: 0,
    transform: `translate(${camX * depth}px, ${camY * depth}px) scale(${1 + (cam - 1) * depth})`, transformOrigin: '50% 45%',
  });
  return (
    <AbsoluteFill style={{background: '#050814', overflow: 'hidden'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id="ripple" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency={`${wave} ${wave * 2.2}`} numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={18 + Math.sin(t * 1.7) * 8} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div style={layer(0.5)}>
        <Img src={staticFile(D + 'u3d_bg.png')} style={{width: W, height: H, objectFit: 'cover'}} />
      </div>
      <div style={layer(0.6)}><Fog y={62} o={0.55} speed={0.05} seed="f1" /></div>
      {/* blue glow where she appears */}
      <div style={{...layer(0.8), mixBlendMode: 'screen'}}>
        <div style={{position: 'absolute', left: W * 0.68, top: H * 0.38, width: W * 0.9, height: W * 0.9, transform: 'translate(-50%,-50%)', borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(140,170,255,0.75), rgba(90,120,255,0.25) 45%, rgba(0,0,0,0))', opacity: interpolate(frame, [0, appear, appear + 30], [0.15, 0.6, glow], cl)}} />
      </div>
      {/* Nidra Devi */}
      <div style={layer(0.9)}>
        <div style={{position: 'absolute', left: W * 0.64, top: H * 0.37 + bob + (1 - ni) * 220, width: W * 0.56, transform: `translate(-50%,-50%) rotate(${sway}deg) scale(${0.85 + 0.15 * ni})`,
          opacity: ni, filter: `blur(${(1 - ni) * 18}px) drop-shadow(0 0 30px rgba(150,180,255,${0.5 + 0.3 * glow}))`}}>
          <Img src={staticFile(D + 'u3d_nidra.png')} style={{width: '100%', filter: 'url(#ripple)'}} />
        </div>
      </div>
      <div style={layer(0.9)}><Sparkles n={40} cx={W * 0.64} cy={H * 0.42} spread={260} seed="s1" from={appear} /></div>
      {/* Lakshman */}
      <div style={layer(1.15)}>
        <div style={{position: 'absolute', left: -W * 0.01 - (1 - li) * 300, bottom: -H * 0.05, width: W * 0.64, transformOrigin: '50% 100%', transform: `scaleY(${breathe})`, opacity: li}}>
          <Img src={staticFile(D + 'u3d_lakshman.png')} style={{width: '100%', filter: `brightness(${0.62 + 0.18 * blueOnHim}) saturate(0.8) drop-shadow(14px -6px 22px rgba(120,160,255,${blueOnHim}))`}} />
        </div>
      </div>
      <div style={layer(1.3)}><Fog y={88} o={0.5} speed={0.09} seed="f2" /></div>
      <Sparkles n={18} cx={W * 0.5} cy={H * 0.7} spread={500} seed="ff" color="#ffe9a8" />
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.6, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,10,0.55) 100%)'}} />
      <Sound />
    </AbsoluteFill>
  );
};

// ---------- B: pose to pose ----------
const POSES: [number, string][] = [[0, 'u3d_p1'], [1.3, 'u3d_p2'], [2.6, 'u3d_p3'], [4.7, 'u3d_p4'], [6.3, 'u3d_p5']];
export const UrmilaPoses: React.FC = () => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const t = frame / FPS;
  const XF = 7;
  return (
    <AbsoluteFill style={{background: '#050814', overflow: 'hidden'}}>
      {POSES.map(([st, img], i) => {
        const a = s2f(st), b = s2f(POSES[i + 1]?.[0] ?? 9.5);
        if (frame < a - 1 || frame > b + XF) return null;
        const o = i === 0 ? 1 : interpolate(frame, [a, a + XF], [0, 1], cl);
        // each pose: tiny "settle" zoom on arrival + continuous slow push across the whole clip
        const settle = interpolate(frame, [a, a + 12], [1.035, 1], {...cl, easing: Easing.out(Easing.cubic)});
        const push = 1.04 + t * 0.018;
        const dx = Math.sin(t * 0.7) * 10, dy = Math.cos(t * 0.5) * 8;
        return (
          <AbsoluteFill key={img} style={{opacity: o}}>
            <Img src={staticFile(D + img + '.png')} style={{width: W, height: H, objectFit: 'cover', transform: `translate(${dx}px,${dy}px) scale(${push * settle})`}} />
          </AbsoluteFill>
        );
      })}
      <Fog y={70} o={0.45} speed={0.06} seed="pf" />
      <AbsoluteFill style={{mixBlendMode: 'screen'}}>
        <div style={{position: 'absolute', left: W * 0.75, top: H * 0.42, width: W, height: W, transform: 'translate(-50%,-50%)', borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(130,160,255,0.45), rgba(0,0,0,0))', opacity: interpolate(frame, [0, s2f(1.3), s2f(2.6)], [0.2, 0.5, 0.8], cl) * (0.85 + Math.sin(t * 3) * 0.15)}} />
      </AbsoluteFill>
      <Sparkles n={34} cx={W * 0.7} cy={H * 0.45} spread={280} seed="ps" from={s2f(1.3)} />
      <AbsoluteFill style={{background: '#fff', mixBlendMode: 'screen', opacity: interpolate(frame, [s2f(2.6) - 2, s2f(2.6) + 3, s2f(2.6) + 25], [0, 0.5, 0], cl)}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,10,0.5) 100%)'}} />
      <Sound />
    </AbsoluteFill>
  );
};
