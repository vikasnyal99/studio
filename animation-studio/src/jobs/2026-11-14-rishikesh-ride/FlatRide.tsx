// Rishikesh auto ride, FLAT SILHOUETTE sample (14 Nov 2026). Silent, 15 s, 1080x1920.
// View out of the side of an auto: Tapovan street -> Ram Jhula over the Ganga -> Triveni Ghat aarti at nightfall.
// Layers slide at different speeds (far hills slow, poles fast). Everything is a shape drawn in code.
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Fonts, Peg, Sun, ramp} from '../../flat/kit';
import {CAM_END, PLACES, RH as H, RW as W, camAt, speedAt} from './ride';

const HORIZON = 1090; // far bank waterline
const BANK = 1405; // near bank / road edge
const INK = '#14110f';
const S = {far: 0.07, mid: 0.14, bank: 0.3, bridge: 0.55, water: 0.8, road: 1, fg: 1.8};
const GHAT = 540 + CAM_END; // ghat centre (road layer) so it sits mid-screen when the auto stops
const BRIDGE = 540 + camAt(150) * S.bridge;

const ridge = (seed: string, base: number, amp: number, len: number) => {
  let d = `M0 ${H}`;
  const a = random(seed) * 9, b = random(seed + 'b') * 7, c = random(seed + 'c') * 5;
  for (let x = 0; x <= len; x += 30) {
    const y = base - amp * (0.5 + 0.5 * Math.sin(x / 290 + a)) * (0.62 + 0.38 * Math.sin(x / 131 + b)) - 16 * Math.sin(x / 47 + c) - 7 * Math.sin(x / 19 + a);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return d + ` L${len} ${H}Z`;
};
const RIDGE_FAR = ridge('far', 900, 420, 1600), RIDGE_MID = ridge('mid', 1010, 330, 2000), RIDGE_NEAR = ridge('near', 1085, 190, 2700);

type B = {x: number; w: number; h: number; k: number; i: number};
const FARB: B[] = [];
{ let x = -40, i = 0; while (x < 2700) { const w = 56 + random('fw' + i) * 92, h = 36 + random('fh' + i) * 112, k = random('fk' + i); FARB.push({x, w, h, k, i}); x += w + random('fg' + i) * 30 - 6; i++; } }

const shikhara = (w: number, h: number) => `M${-w} 0 L${-w} ${-h * 0.34} Q${-w * 0.92} ${-h * 0.8} 0 ${-h} Q${w * 0.92} ${-h * 0.8} ${w} ${-h * 0.34} L${w} 0Z`;

/** Far bank: ashrams, small temples, trees. lights=true draws only the lit windows. */
const FarBank: React.FC<{lights?: boolean; night: number}> = ({lights, night}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {FARB.map(({x, w, h, k, i}) => {
        if (k < 0.17) {
          if (lights) return <circle key={i} cx={x + w / 2} cy={HORIZON - 14} r={5} fill="#ffcf73" opacity={night * (0.7 + 0.3 * Math.sin(f / 9 + i))} />;
          return <g key={i} transform={`translate(${x + w / 2} ${HORIZON})`}><path d={shikhara(w * 0.36, h * 1.7)} /><rect x={-1.5} y={-h * 1.7 - 26} width={3} height={28} /><path d={`M1 ${-h * 1.7 - 26} l${16 + Math.sin(f / 7 + i) * 3} 6 l-16 6Z`} fill="#c8662a" /><rect x={-w * 0.5} y={-h * 0.3} width={w} height={h * 0.3} /></g>;
        }
        if (k < 0.36) {
          if (lights) return null;
          return <g key={i}><circle cx={x + w * 0.3} cy={HORIZON - h * 0.42} r={w * 0.34} /><circle cx={x + w * 0.68} cy={HORIZON - h * 0.3} r={w * 0.3} /><rect x={x + w * 0.1} y={HORIZON - h * 0.3} width={w * 0.8} height={h * 0.3} /></g>;
        }
        if (lights) {
          const cols = Math.floor((w - 12) / 16), rows = Math.floor((h - 12) / 22);
          return <g key={i}>{Array.from({length: cols * rows}, (_, n) => { const th = random(`fl${i}-${n}`); if (th > 0.55) return null; const o = Math.max(0, Math.min(1, (night * 1.25 - th) * 5)); return <rect key={n} x={x + 9 + (n % cols) * 16} y={HORIZON - h + 10 + Math.floor(n / cols) * 22} width={6} height={9} fill="#ffcf73" opacity={o * 0.9} />; })}</g>;
        }
        return <g key={i}><rect x={x} y={HORIZON - h} width={w} height={h + 2} />{k > 0.8 && <path d={`M${x + w * 0.25} ${HORIZON - h} q${w * 0.25} ${-w * 0.42} ${w * 0.5} 0Z`} />}{k > 0.62 && k < 0.8 && <rect x={x + w * 0.6} y={HORIZON - h - 16} width={w * 0.24} height={16} />}</g>;
      })}
    </g>
  );
};

const Bridge: React.FC = () => {
  const f = useCurrentFrame();
  const deck = 1168, top = 925, half = 430, sag = (x: number) => top + (deck - 26 - top) * (1 - (x / half) ** 2);
  const pts = Array.from({length: 41}, (_, i) => { const x = -half + (i / 40) * half * 2; return `${x} ${sag(x).toFixed(1)}`; }).join(' L');
  return (
    <g transform={`translate(${BRIDGE} 0)`} fill="#17161a" stroke="#17161a">
      <path d={`M${-half} ${top} L${pts}`} fill="none" strokeWidth={5} />
      <path d={`M${-half} ${top} L${-half - 300} ${deck} M${half} ${top} L${half + 300} ${deck}`} fill="none" strokeWidth={5} />
      {Array.from({length: 27}, (_, i) => { const x = -half + 31 + i * 30.7; return <line key={i} x1={x} y1={sag(x)} x2={x} y2={deck} strokeWidth={2} />; })}
      <rect x={-half - 320} y={deck} width={half * 2 + 640} height={9} stroke="none" />
      <rect x={-half - 320} y={deck - 20} width={half * 2 + 640} height={3} stroke="none" />
      {[-half, half].map((x) => (
        <g key={x} stroke="none">
          <path d={`M${x - 22} ${HORIZON + 30} L${x - 13} ${top - 8} L${x - 5} ${top - 8} L${x - 9} ${HORIZON + 30}Z M${x + 22} ${HORIZON + 30} L${x + 13} ${top - 8} L${x + 5} ${top - 8} L${x + 9} ${HORIZON + 30}Z`} />
          <rect x={x - 17} y={top - 16} width={34} height={12} /><rect x={x - 18} y={top + 70} width={36} height={7} /><rect x={x - 20} y={top + 150} width={40} height={7} />
          <rect x={x - 1.5} y={top - 58} width={3} height={44} /><path d={`M${x + 1} ${top - 58} l${26 + Math.sin(f / 6 + x) * 4} 9 l-26 9Z`} fill="#d9772b" />
        </g>
      ))}
      {Array.from({length: 9}, (_, i) => { const dir = i % 2 ? 1 : -1, x = ((random('bp' + i) * 800 + dir * f * 0.5 + 8000) % 800) - 400; return <g key={i} transform={`translate(${x} ${deck}) scale(0.2)`} stroke="none"><Peg x={0} footY={0} body="#17161a" walk={1} seed={i} /></g>; })}
    </g>
  );
};

const Tree: React.FC<{x: number; s?: number; tall?: boolean}> = ({x, s = 1, tall}) => {
  const f = useCurrentFrame(), th = tall ? 420 : 170;
  return (
    <g transform={`translate(${x} ${BANK + 6}) scale(${s})`}>
      <path d={`M-10 0 L-5 ${-th} L5 ${-th} L10 0Z`} />
      <g transform={`rotate(${Math.sin(f / 45 + x) * 1.2} 0 ${-th})`}>
        <circle cx={0} cy={-th - 55} r={82} /><circle cx={-64} cy={-th - 18} r={54} /><circle cx={66} cy={-th - 22} r={58} /><circle cx={-8} cy={-th - 116} r={52} />
      </g>
    </g>
  );
};

const SHOPS = [
  {x: 40, w: 300, h: 340, sign: 'CAFE', floors: 2}, {x: 372, w: 230, h: 215, sign: 'CHAI', floors: 1},
  {x: 760, w: 320, h: 410, sign: 'YOGA', floors: 2}, {x: 1108, w: 215, h: 200, sign: 'MOMOS', floors: 1}, {x: 1338, w: 150, h: 290, sign: '', floors: 2},
];
const FLAG_COL = ['#3f6f9a', '#e8e0cc', '#b8452f', '#4f8a56', '#d9a53a'];

const Shop: React.FC<{x: number; w: number; h: number; sign: string; floors: number; lights?: boolean; night: number}> = ({x, w, h, sign, floors, lights, night}) => {
  const f = useCurrentFrame();
  const glow = 0.55 + 0.45 * night;
  if (lights) {
    return (
      <g transform={`translate(${x} ${BANK})`}>
        <rect x={22} y={-128} width={w - 44} height={128} fill="#ffb95a" opacity={0.78 * glow} />
        {floors > 1 && [0.2, 0.62].map((k) => <rect key={k} x={w * k} y={-h + 46} width={w * 0.18} height={70} fill="#ffcf73" opacity={0.72 * glow * (0.9 + 0.1 * Math.sin(f / 23 + x + k * 9))} />)}
        {sign && <><rect x={w * 0.14} y={-172} width={w * 0.72} height={40} rx={4} fill="#ffe2a0" opacity={0.92} /><text x={w / 2} y={-143} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={28} letterSpacing={3} fill="#2a180c">{sign}</text></>}
        {Array.from({length: Math.floor(w / 34)}, (_, i) => <circle key={i} cx={14 + i * 34} cy={-196 + Math.sin((i / (w / 34)) * Math.PI) * 13} r={4.5} fill="#ffe6a8" opacity={0.6 + 0.4 * Math.sin(f / 11 + i * 1.7 + x)} />)}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${BANK})`}>
      <rect x={0} y={-h} width={w} height={h + 4} />
      <rect x={-8} y={-h - 10} width={w + 16} height={12} />
      {floors > 1 && <><rect x={-14} y={-h + 126} width={w + 28} height={8} />{Array.from({length: Math.floor(w / 18)}, (_, i) => <rect key={i} x={-10 + i * 18} y={-h + 96} width={3} height={32} />)}<rect x={-14} y={-h + 94} width={w + 28} height={4} /></>}
      <path d={`M-18 -180 L${w + 18} -180 L${w + 34} -132 L-34 -132Z`} fill="#2b1a12" />
      {x === 372 && [0, 1, 2].map((i) => { const p = ((f + i * 34) % 100) / 100; return <circle key={i} cx={w * 0.5 + Math.sin(p * 5 + i) * 12} cy={-140 - p * 150} r={10 + p * 22} fill="#f7e7c4" opacity={(1 - p) * 0.2} />; })}
    </g>
  );
};

const Cow: React.FC<{x: number}> = ({x}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${BANK + 44}) scale(1.15)`}>
      <rect x={-78} y={-120} width={150} height={66} rx={26} /><circle cx={38} cy={-122} r={24} />
      <g transform={`rotate(${22 + Math.sin(f / 30) * 5} 70 -112)`}><ellipse cx={104} cy={-110} rx={32} ry={19} /><path d="M92 -126 q-6 -24 12 -30 q-8 16 0 28Z M110 -128 q0 -22 18 -24 q-10 12 -6 26Z" /></g>
      {[-62, -36, 36, 58].map((lx) => <rect key={lx} x={lx} y={-62} width={12} height={62} rx={3} />)}
      <path d={`M-76 -108 q${-16 + Math.sin(f / 14) * 9} 30 ${-6 + Math.sin(f / 14) * 14} 66`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Scooter: React.FC<{lights?: boolean}> = ({lights}) => {
  const f = useCurrentFrame();
  const x = 2650 - f * 7, y = BANK + 96 - Math.abs(Math.sin(f / 4)) * 2;
  if (lights) return <g transform={`translate(${x} ${y})`}><path d="M-70 -92 L-430 -30 L-430 -150Z" fill="#ffe6a8" opacity={0.2} /><circle cx={-70} cy={-92} r={9} fill="#fff1c9" /></g>;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx={-56} cy={-24} r={24} /><circle cx={62} cy={-24} r={24} />
      <path d="M-72 -40 L-64 -104 L-48 -104 L-38 -56 L40 -56 L50 -84 L92 -84 L88 -36 L-60 -34Z" />
      <rect x={-78} y={-112} width={34} height={7} rx={3} />
      <g transform="translate(14 -70) scale(0.95)"><Peg x={0} footY={0} body="#241812" turban="#b8452f" seed={3} /></g>
    </g>
  );
};

const AARTI = [-380, -190, 0, 190, 380];
const Lamp: React.FC<{x: number; i: number; on: number}> = ({x, i, on}) => {
  const f = useCurrentFrame();
  const a = f / 15 + 0.25 * Math.sin(i), cx = x + 46 + Math.cos(a) * 40, cy = BANK - 150 + Math.sin(a) * 34;
  const fl = 1 + 0.12 * Math.sin(f / 2.3 + i * 4) + 0.08 * Math.sin(f / 1.3 + i);
  return (
    <g opacity={on}>
      <circle cx={cx} cy={cy - 20} r={150} fill="url(#lampGlow)" opacity={0.55 + 0.1 * Math.sin(f / 5 + i)} />
      <path d={`M${cx - 26} ${cy} h52 l-10 14 h-32Z M${cx - 4} ${cy + 14} h8 v18 h-8Z`} fill="#3a2410" />
      {[-18, -6, 6, 18, 0].map((dx, k) => { const s = (k === 4 ? 1.5 : 1) * fl; return <path key={k} d={`M${cx + dx} ${cy - 2} q${-9 * s} ${-14 * s} ${Math.sin(f / 3 + k + i) * 4} ${-34 * s} q${9 * s} ${18 * s} 0 ${34 * s}Z`} fill={k === 4 ? '#fff2c2' : '#ffb347'} />; })}
      {[0, 1, 2, 3].map((k) => { const p = ((f + k * 22 + i * 13) % 90) / 90; return <circle key={k} cx={cx + Math.sin(p * 6 + k + i) * 22} cy={cy - 40 - p * 260} r={14 + p * 40} fill="#f3dfc0" opacity={(1 - p) * 0.1} />; })}
    </g>
  );
};

/** Screen-fixed auto-rickshaw frame: roof with fringe, pillars, sill, hanging marigold charm, driver. */
export const AutoFrame: React.FC<{ink?: string}> = ({ink = '#0c0a09'}) => {
  const f = useCurrentFrame(), sp = speedAt(f);
  const shake = (Math.sin(f * 1.9) * 1.5 + Math.sin(f * 0.83) * 1.1) * sp + Math.sin(f / 3.1) * 0.35 * (1 - sp);
  const swing = (Math.sin(f / 8.5) * 7 + Math.sin(f / 3.3) * 2) * (0.25 + 0.75 * sp) - 5 * ramp(f, 0, 40, 1, 0) + 4 * ramp(f, 255, 300) * ramp(f, 300, 380, 1, 0);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(0 ${shake})`}>
        <path d={`M-10 -10 H${W + 10} V148 Q${W * 0.5} 196 -10 152Z`} fill={ink} />
        <path d={`M-10 148 Q${W * 0.5} 192 ${W + 10} 144`} fill="none" stroke="#c99a2e" strokeWidth={7} opacity={0.75} />
        {Array.from({length: 31}, (_, i) => { const x = 18 + i * 35, y = 152 + Math.sin((x / W) * Math.PI) * 22 - (x / W) * 4; return <path key={i} d={`M${x - 14} ${y} q14 ${34 + Math.sin(f / 6 + i * 0.9) * 5 * sp} 28 0Z`} fill={i % 2 ? '#8c2f22' : '#c99a2e'} opacity={0.9} transform={`rotate(${Math.sin(f / 7 + i * 0.6) * 5 * (0.3 + sp)} ${x} ${y})`} />; })}
        <path d={`M-10 140 H44 L30 ${H} H-10Z`} fill={ink} />
        <path d={`M${W + 10} 130 H${W - 64} L${W - 34} ${H} H${W + 10}Z`} fill={ink} />
        <path d={`M-10 1716 Q${W * 0.42} 1668 ${W + 10} 1704 V${H + 10} H-10Z`} fill={ink} />
        <path d={`M-10 1716 Q${W * 0.42} 1668 ${W + 10} 1704`} fill="none" stroke="#c99a2e" strokeWidth={5} opacity={0.5} />
        {/* driver: back of head with a muffler, shoulder */}
        <g transform={`translate(0 ${Math.sin(f / 26) * 2})`}>
          <path d={`M${W - 330} ${H + 10} Q${W - 320} 1570 ${W - 180} 1540 Q${W - 60} 1530 ${W + 10} 1600 V${H + 10}Z`} fill={ink} />
          <circle cx={W - 168} cy={1452} r={78} fill={ink} />
          <path d={`M${W - 250} 1492 q82 44 166 0 l6 44 q-90 42 -178 0Z`} fill="#6e2a1e" />
        </g>
        {/* marigold + bell charm */}
        <g transform={`rotate(${swing} 214 170)`}>
          <line x1={214} y1={170} x2={214} y2={420} stroke="#2a1c10" strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={214 + (i % 2 ? 3 : -3)} cy={228 + i * 30} r={17} fill={i % 2 ? '#f08a24' : '#f3b63a'} />)}
          <path d="M214 404 q-30 6 -34 54 h68 q-4 -48 -34 -54Z" fill="#c99a2e" /><circle cx={214} cy={464} r={8} fill="#8a6418" />
        </g>
      </g>
    </svg>
  );
};

export const PlaceLabels: React.FC<{font?: string; color?: string; places?: [string, string, number, number][]}> = ({font = 'DMSerif', color = '#fff6e2', places = PLACES}) => {
  const f = useCurrentFrame();
  return (
    <>
      {places.map(([title, sub, from, to]) => {
        const o = Math.min(ramp(f, from, from + 22), ramp(f, to - 22, to, 1, 0));
        if (o <= 0) return null;
        return (
          <div key={title} style={{position: 'absolute', left: 0, right: 0, top: 262, textAlign: 'center', opacity: o, transform: `translateY(${(1 - ramp(f, from, from + 28)) * 16}px)`}}>
            <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 30, color: '#ffd98a', letterSpacing: 7, textShadow: '0 2px 14px rgba(0,0,0,.55)'}}>{sub}</div>
            <div style={{fontFamily: font, fontSize: 104, color, textShadow: '0 3px 26px rgba(0,0,0,.55)', lineHeight: 1.12}}>{title}</div>
            <div style={{width: 170 * ramp(f, from + 6, from + 40), height: 5, background: '#f08a24', margin: '14px auto 0'}} />
          </div>
        );
      })}
    </>
  );
};

export const FlatRide: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f), sp = speedAt(f);
  const night = ramp(f, 150, 330);
  const aarti = ramp(f, 262, 330);
  const L = (s: number) => `translate(${(-cam * s).toFixed(2)} 0)`;
  const sunY = 800 + ramp(f, 0, 330, 0, 330, (x) => x);
  return (
    <AbsoluteFill style={{background: '#0a1420'}}>
      <Fonts />
      <svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="rSkyDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1f4a4b" /><stop offset="0.3" stopColor="#5f8a6c" /><stop offset="0.47" stopColor="#e2b45c" /><stop offset="0.58" stopColor="#f6d58a" /></linearGradient>
          <linearGradient id="rSkyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070f1a" /><stop offset="0.32" stopColor="#152439" /><stop offset="0.5" stopColor="#3d3a4c" /><stop offset="0.58" stopColor="#9a5f3c" /></linearGradient>
          <linearGradient id="rWaterDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3cf85" /><stop offset="0.35" stopColor="#9aa877" /><stop offset="1" stopColor="#23504f" /></linearGradient>
          <linearGradient id="rWaterNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a3c" /><stop offset="0.3" stopColor="#2b3145" /><stop offset="1" stopColor="#0a1524" /></linearGradient>
          <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.95" /><stop offset="0.3" stopColor="#ffa63a" stopOpacity="0.45" /><stop offset="1" stopColor="#ff8a1e" stopOpacity="0" /></radialGradient>
          <radialGradient id="diyaGlow"><stop offset="0" stopColor="#fff0b8" stopOpacity="1" /><stop offset="0.4" stopColor="#ffb040" stopOpacity="0.5" /><stop offset="1" stopColor="#ffb040" stopOpacity="0" /></radialGradient>
          <linearGradient id="hazeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d58a" stopOpacity="0" /><stop offset="1" stopColor="#f6d58a" stopOpacity="0.5" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#rSkyDay)" />
        <rect width={W} height={H} fill="url(#rSkyNight)" opacity={night} />
        {/* stars and birds */}
        <g opacity={night}>{Array.from({length: 110}, (_, i) => <circle key={i} cx={random('sx' + i) * W} cy={170 + random('sy' + i) * 640} r={0.9 + random('sr' + i) * 1.9} fill="#fff" opacity={0.35 + 0.35 * Math.sin(f / (18 + random('st' + i) * 30) + i)} />)}</g>
        <g transform={`translate(${-cam * 0.03} 0)`}><Sun x={690} y={sunY} opacity={1 - night * 0.75} rays={1 - night} /></g>
        <g opacity={1 - night} fill="none" stroke="#24352f" strokeWidth={4} strokeLinecap="round">
          {Array.from({length: 7}, (_, i) => { const x = 980 - f * 0.9 - i * 46 - (i % 2) * 20, y = 560 + i * 17 * (i % 2 ? 1 : -1) + Math.sin(f / 30 + i) * 8, fl = Math.sin(f / 4 + i) * 9; return <path key={i} d={`M${x - 15} ${y - fl} Q${x - 7} ${y - 4} ${x} ${y} Q${x + 7} ${y - 4} ${x + 15} ${y - fl}`} />; })}
        </g>
        {/* hills */}
        <g transform={L(S.far)}><path d={RIDGE_FAR} fill="#5b7c69" /><path d={RIDGE_FAR} fill="#1b2a3d" opacity={night * 0.85} /></g>
        <g transform={L(S.mid)}><path d={RIDGE_MID} fill="#3f6052" /><path d={RIDGE_MID} fill="#121d2c" opacity={night * 0.85} /></g>
        <rect y={760} width={W} height={340} fill="url(#hazeG)" opacity={0.75 * (1 - night)} />
        <g transform={L(0.22)}><path d={RIDGE_NEAR} fill="#2a4239" /><path d={RIDGE_NEAR} fill="#0d1622" opacity={night * 0.85} /></g>
        {/* far bank */}
        <g transform={L(S.bank)} fill="#1d2c2b"><FarBank night={night} /><rect x={-50} y={HORIZON - 3} width={3200} height={8} /></g>
        {/* Ganga */}
        <rect y={HORIZON} width={W} height={BANK - HORIZON + 10} fill="url(#rWaterDay)" />
        <rect y={HORIZON} width={W} height={BANK - HORIZON + 10} fill="url(#rWaterNight)" opacity={night} />
        <g transform={`translate(${-cam * 0.03} 0)`} opacity={(1 - night) * 0.5}><rect x={650} y={HORIZON} width={80} height={320} fill="#fff1c0" opacity={0.35} /></g>
        {Array.from({length: 80}, (_, i) => {
          const d = random('wd' + i), y = HORIZON + 8 + d * d * 300, w = 14 + d * 90;
          const x = (((random('wx' + i) * (W + 300) - cam * (0.3 + d * 0.5) - f * (0.3 + d)) % (W + 300)) + (W + 300)) % (W + 300) - 150;
          return <rect key={i} x={x} y={y} width={w} height={2 + d * 3} rx={2} fill={night > 0.6 ? '#ffc777' : '#fff3c9'} opacity={(0.1 + 0.3 * Math.abs(Math.sin(f / (14 + random('wf' + i) * 20) + i))) * (1 - night * 0.45)} />;
        })}
        <g transform={L(S.bank)}><FarBank lights night={night} /></g>
        {/* far-bank lights reflected in the water */}
        <g transform={L(S.bank)} opacity={night * 0.5}>{FARB.filter((b) => b.k > 0.5).map((b) => <rect key={b.i} x={b.x + b.w * 0.4} y={HORIZON + 6} width={5} height={40 + (b.h % 50)} fill="#ffcf73" opacity={0.35 + 0.25 * Math.sin(f / 7 + b.i)} />)}</g>
        {/* Ram Jhula */}
        <g transform={L(S.bridge)}><Bridge /></g>
        {/* a raft drifting */}
        <g transform={`${L(0.7)} translate(${1250 - f * 0.8} ${1296 + Math.sin(f / 18) * 4}) rotate(${Math.sin(f / 22) * 2})`} fill="#1b1614">
          <path d="M-92 0 Q-100 -26 -70 -28 H70 Q100 -26 92 0 Q0 16 -92 0Z" />
          {[-48, -16, 16, 48].map((x, i) => <g key={x} transform={`translate(${x} -22) scale(0.36)`}><Peg x={0} footY={0} h={110} body="#1b1614" turban={i % 2 ? '#d9772b' : '#3f6f9a'} seed={i} /></g>)}
        </g>
        {/* floating diyas near the ghat */}
        <g transform={L(S.water)} opacity={aarti}>
          {Array.from({length: 16}, (_, i) => { const x = GHAT * S.water + 620 - random('dx' + i) * 1300 - f * (0.35 + random('dv' + i) * 0.4) + 180, y = 1150 + random('dy' + i) * 200 + Math.sin(f / 16 + i) * 3; return <g key={i}><rect x={x - 2} y={y + 6} width={4} height={34} fill="#ffb040" opacity={0.3} /><circle cx={x} cy={y} r={22} fill="url(#diyaGlow)" opacity={0.75 + 0.25 * Math.sin(f / 3 + i)} /><circle cx={x} cy={y} r={3.4} fill="#fff4cf" /></g>; })}
        </g>
        {/* near bank: Tapovan street, river railing, ghat */}
        <g transform={L(S.road)} fill={INK}>
          <rect x={-200} y={BANK} width={CAM_END + W + 600} height={H} fill="#17120e" />
          <rect x={-200} y={BANK} width={CAM_END + W + 600} height={5} fill="#3a2b1c" />
          {SHOPS.map((s) => <Shop key={s.x} {...s} night={night} />)}
          <Tree x={668} /><Tree x={1560} s={0.9} tall /><Tree x={2460} s={1.05} tall /><Tree x={3320} s={0.95} tall />
          {/* prayer flags between the cafes */}
          {[[340, 760, 372], [1080, 1340, 240]].map(([x0, x1, yy], k) => <g key={k}>{Array.from({length: Math.floor((x1 - x0) / 34)}, (_, i) => { const u = (i + 0.5) / Math.floor((x1 - x0) / 34), x = x0 + u * (x1 - x0), y = BANK - yy + Math.sin(u * Math.PI) * 40; return <path key={i} d={`M${x - 12} ${y} h24 l${Math.sin(f / 6 + i) * 3} 30 h-24Z`} fill={FLAG_COL[i % 5]} opacity={0.85} transform={`skewX(${Math.sin(f / 7 + i * 0.8) * 9})`} style={{transformBox: 'fill-box', transformOrigin: 'top'}} />; })}</g>)}
          {/* river railing */}
          {Array.from({length: 62}, (_, i) => { const x = 1640 + i * 62; return x > GHAT - 640 ? null : <g key={i}><rect x={x} y={BANK - 66} width={9} height={70} /><path d={`M${x + 9} ${BANK - 56} q26 20 53 0`} fill="none" stroke={INK} strokeWidth={4} /></g>; })}
          <Cow x={2260} />
          {/* a small roadside shrine */}
          <g transform={`translate(2900 ${BANK})`}><path d={shikhara(46, 230)} /><rect x={-62} y={-52} width={124} height={56} /><rect x={-1.5} y={-262} width={3} height={34} /><path d={`M1 -262 l${24 + Math.sin(f / 6) * 4} 8 l-24 8Z`} fill="#d9772b" /></g>
          {/* walkers and sitters */}
          <Peg x={300 + f * 0.9} footY={BANK + 70} body="#2a1d14" turban="#d9772b" walk={1} seed={1} />
          <Peg x={980 - f * 0.7} footY={BANK + 104} body="#241812" shawl="#5d4a36" walk={1} seed={2} />
          <Peg x={1250 + f * 0.5} footY={BANK + 60} body="#2a1d14" walk={1} seed={5} />
          <Peg x={1990} footY={BANK + 40} h={86} body="#b8571f" turban="#d9772b" seed={7} />
          <Peg x={2070} footY={BANK + 44} h={82} body="#a34d1c" seed={8} />
          <Peg x={3080 + f * 0.6} footY={BANK + 80} body="#241812" turban="#e8e0cc" walk={1} seed={9} />
          <Scooter />
          {/* ghat: plinths, flag masts, priests */}
          <rect x={GHAT - 620} y={BANK - 16} width={1240} height={24} fill="#221810" />
          {[-600, 600].map((dx) => <g key={dx} transform={`translate(${GHAT + dx} ${BANK})`}><rect x={-6} y={-560} width={12} height={564} /><path d={`M6 -556 l${86 + Math.sin(f / 6 + dx) * 8} 22 l-86 26Z`} fill="#d9772b" /><rect x={-22} y={-20} width={44} height={24} /></g>)}
          {AARTI.map((dx, i) => <g key={dx}><rect x={GHAT + dx - 44} y={BANK - 46} width={88} height={50} fill="#1a120c" /><rect x={GHAT + dx - 54} y={BANK - 52} width={108} height={10} fill="#1a120c" /><Peg x={GHAT + dx} footY={BANK - 50} h={170} body="#7a2f1c" shawl="#d9a53a" seed={i + 20} /></g>)}
        </g>
        {/* dusk darkening over shapes, lights stay bright above it */}
        <rect width={W} height={H} fill="#070d18" opacity={night * 0.34} />
        <g transform={L(S.road)}>
          {SHOPS.map((s) => <Shop key={s.x} {...s} lights night={night} />)}
          <Scooter lights />
          <circle cx={2900} cy={BANK - 26} r={46} fill="url(#diyaGlow)" opacity={0.8 + 0.2 * Math.sin(f / 4)} />
          {/* ghat string lights */}
          {Array.from({length: 34}, (_, i) => { const u = i / 33, x = GHAT - 600 + u * 1200, y = BANK - 540 + Math.sin(u * Math.PI) * 120; return <g key={i} opacity={aarti}><circle cx={x} cy={y} r={15} fill="url(#diyaGlow)" opacity={0.6} /><circle cx={x} cy={y} r={4.5} fill="#ffe9b0" opacity={0.65 + 0.35 * Math.sin(f / 9 + i * 2.1)} /></g>; })}
          {AARTI.map((dx, i) => <Lamp key={dx} x={GHAT + dx} i={i} on={aarti} />)}
          {/* the crowd, seen from behind, lit by the lamps */}
          {Array.from({length: 30}, (_, i) => { const row = i % 3, x = GHAT - 590 + (Math.floor(i / 3) + random('cx' + i) * 0.6) * 124 + row * 40, y = BANK + 92 + row * 78, s = 1 + row * 0.2; return <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Peg x={0} footY={0} h={84} body={['#1c1512', '#221915', '#17110e'][i % 3]} turban={i % 4 === 0 ? '#8c2f22' : i % 5 === 0 ? '#c99a2e' : undefined} shawl={i % 3 === 1 ? '#3a2a20' : undefined} seed={i} /></g>; })}
          {/* embers */}
          {Array.from({length: 36}, (_, i) => { const p = ((f * (0.5 + random('ev' + i) * 0.7) + random('ep' + i) * 300) % 300) / 300; return <circle key={i} cx={GHAT - 520 + random('ex' + i) * 1040 + Math.sin(p * 9 + i) * 26} cy={BANK - 150 - p * 620} r={1.6 + random('er' + i) * 2.2} fill="#ffb347" opacity={(1 - p) * 0.75 * aarti} />; })}
        </g>
        {/* fast foreground: poles, wires, roadside bushes */}
        <g transform={L(S.fg)} fill="#0b0908">
          {Array.from({length: 8}, (_, i) => { const x = 900 + i * 1050; return x > GHAT * S.fg - 900 ? null : <g key={i}><rect x={x} y={300} width={26} height={H} /><rect x={x - 70} y={372} width={166} height={12} /><path d={`M${x + 13} 378 q525 ${130} 1050 0 M${x - 60} 378 q525 ${170} 1050 0`} fill="none" stroke="#0b0908" strokeWidth={4} opacity={0.7} /></g>; })}
          {Array.from({length: 9}, (_, i) => { const x = 380 + i * 760 + random('bx' + i) * 300; return x > GHAT * S.fg - 1100 ? null : <g key={i}><circle cx={x} cy={1770} r={120} /><circle cx={x + 130} cy={1800} r={90} /><circle cx={x - 110} cy={1810} r={80} /></g>; })}
        </g>
        {/* drifting dust motes in the last light */}
        {Array.from({length: 46}, (_, i) => { const v = 0.3 + random('ds' + i) * 0.7, x = (((random('dx2' + i) * W - cam * 0.6 * v - f * v) % W) + W) % W, y = (random('dy2' + i) * 1500 - f * v * 0.3 + H * 4) % 1500 + 200; return <circle key={i} cx={x} cy={y} r={1.4 + random('dr' + i) * 2.6} fill="#ffe9b0" opacity={0.1 + random('do' + i) * 0.24} />; })}
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 58%, rgba(0,0,0,0) 48%, rgba(8,5,2,0.5) 100%)'}} />
      <AutoFrame />
      <PlaceLabels />
      <svg width="100%" height="100%" viewBox="0 0 270 480" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.1}}>
        <filter id="rGrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 12} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="270" height="480" filter="url(#rGrain)" />
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: ramp(f, 0, 14, 1, 0)}} />
      {sp < 0 && null}
    </AbsoluteFill>
  );
};
