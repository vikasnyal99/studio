// Flat silhouette kit: gradient sky, sun with turning rays, dust, grain, peg people, labels.
// Everything is a vector shape moved on easing curves; nothing is a painted still.
import React from 'react';
import {Easing, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame} from 'remotion';

export const W = 1920, H = 1080;
export const ease = Easing.bezier(0.4, 0, 0.2, 1);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, e = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const FONT_FILES: [string, string, string][] = [['Inter', 'fonts/Inter.ttf', '100 900'], ['DMSerif', 'fonts/DMSerifDisplay-Regular.ttf', '400']];
/** Loads the house fonts and holds the render until they are ready. */
export const Fonts: React.FC = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all(FONT_FILES.map(([name, file, weight]) => new FontFace(name, `url(${staticFile(file)})`, {weight}).load().then((ff) => (document as any).fonts.add(ff))))
      .then(() => continueRender(handle), () => continueRender(handle));
  }, [handle]);
  return null;
};

/** Two skies cross-faded: evening (teal to amber) and night (navy to ember). night = 0..1 */
export const Sky: React.FC<{night: number}> = ({night}) => (
  <>
    <defs>
      <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#24504d" /><stop offset="0.45" stopColor="#8f9a66" />
        <stop offset="0.7" stopColor="#e2b45c" /><stop offset="1" stopColor="#f3cf7e" />
      </linearGradient>
      <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a1420" /><stop offset="0.5" stopColor="#1c2c40" />
        <stop offset="0.72" stopColor="#4a4250" /><stop offset="1" stopColor="#a8683c" />
      </linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#skyDay)" />
    <rect width={W} height={H} fill="url(#skyNight)" opacity={night} />
  </>
);

export const Sun: React.FC<{x: number; y: number; opacity?: number; rays?: number}> = ({x, y, opacity = 1, rays = 1}) => {
  const f = useCurrentFrame();
  const n = 22;
  return (
    <g opacity={opacity}>
      <defs>
        <radialGradient id="sunGlow"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" /><stop offset="0.25" stopColor="#ffd77a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd77a" stopOpacity="0" /></radialGradient>
        <radialGradient id="rayFade"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="rayMask"><circle cx={x} cy={y} r={1150} fill="url(#rayFade)" /></mask>
      </defs>
      <g mask="url(#rayMask)" opacity={0.13 * rays}>
        <g transform={`rotate(${f * 0.06} ${x} ${y})`}>
          {Array.from({length: n}, (_, i) => {
            const a0 = (i / n) * Math.PI * 2, a1 = a0 + (Math.PI / n) * 0.9, R = 1600;
            return <path key={i} d={`M${x} ${y} L${x + Math.cos(a0) * R} ${y + Math.sin(a0) * R} L${x + Math.cos(a1) * R} ${y + Math.sin(a1) * R}Z`} fill="#fff1c0" />;
          })}
        </g>
      </g>
      <circle cx={x} cy={y} r={430} fill="url(#sunGlow)" />
      <circle cx={x} cy={y} r={62 + Math.sin(f / 40) * 1.5} fill="#fff4cf" />
    </g>
  );
};

export const Stars: React.FC<{opacity: number}> = ({opacity}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={opacity}>
      {Array.from({length: 90}, (_, i) => (
        <circle key={i} cx={random('sx' + i) * W} cy={random('sy' + i) * 620} r={0.8 + random('sr' + i) * 1.6} fill="#fff"
          opacity={0.35 + 0.35 * Math.sin(f / (18 + random('st' + i) * 30) + i)} />
      ))}
    </g>
  );
};

/** Slow floating dust motes. */
export const Dust: React.FC<{count?: number; color?: string}> = ({count = 70, color = '#ffe9b0'}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({length: count}, (_, i) => {
        const sp = 0.25 + random('ds' + i) * 0.6;
        const x = (random('dx' + i) * W + f * sp + Math.sin(f / 50 + i) * 14) % W;
        const y = (random('dy' + i) * H - f * sp * 0.35 + H * 10) % H;
        return <circle key={i} cx={x} cy={y} r={1.2 + random('dr' + i) * 2.6} fill={color} opacity={0.12 + random('do' + i) * 0.3} />;
      })}
    </g>
  );
};

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.11}) => {
  const f = useCurrentFrame();
  return (
    <svg width={W} height={H} viewBox="0 0 480 270" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity}}>
      <filter id="grainF"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width="480" height="270" filter="url(#grainF)" />
    </svg>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.55}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(8,5,2,${strength}) 100%)`}} />
);

/** Peg person: tapered body, round head, turban colour. No face, no limbs. Breathes; bobs while walking. */
export const Peg: React.FC<{x: number; footY: number; h?: number; body: string; turban?: string; walk?: number; shawl?: string; seed?: number}> = ({x, footY, h = 150, body, turban, walk = 0, shawl, seed = 0}) => {
  const f = useCurrentFrame();
  const bob = Math.abs(Math.sin(f / 5.5 + seed)) * 5 * walk;
  const breathe = 1 + Math.sin(f / 26 + seed) * 0.012;
  const lean = Math.sin(f / 5.5 + seed) * 1.6 * walk;
  const top = -h;
  return (
    <g transform={`translate(${x} ${footY - bob}) rotate(${lean}) scale(1 ${breathe})`}>
      <path d={`M-24 0 L-17 ${top + 14} Q-17 ${top} 0 ${top} Q17 ${top} 17 ${top + 14} L24 0Z`} fill={body} />
      {shawl && <path d={`M-18 ${top + 20} L17 ${top + 6} L18 ${top + 30} L-20 ${top + 62}Z`} fill={shawl} />}
      <circle cx={0} cy={top - 20} r={20} fill="#3b2a1f" />
      {turban && <path d={`M-23 ${top - 22} Q-22 ${top - 48} 0 ${top - 47} Q24 ${top - 48} 23 ${top - 22} Q0 ${top - 31} -23 ${top - 22}Z`} fill={turban} />}
    </g>
  );
};

/** Lower-third label: orange rule, serif title, small subline. */
export const Label: React.FC<{title: string; sub?: string; from: number; to: number}> = ({title, sub, from, to}) => {
  const f = useCurrentFrame();
  const o = Math.min(ramp(f, from, from + 22), ramp(f, to - 22, to, 1, 0));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 96, bottom: 92, opacity: o, transform: `translateY(${(1 - ramp(f, from, from + 28)) * 14}px)`}}>
      <div style={{width: 150 * ramp(f, from, from + 34), height: 5, background: '#f08a24', marginBottom: 14}} />
      <div style={{fontFamily: 'DMSerif', fontSize: 56, color: '#fff6e2', textShadow: '0 2px 18px rgba(0,0,0,.6)', lineHeight: 1.1}}>{title}</div>
      {sub && <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 26, color: '#f3c877', marginTop: 8, letterSpacing: 0.5}}>{sub}</div>}
    </div>
  );
};
