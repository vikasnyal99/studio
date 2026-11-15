// Style test (13 Nov 2026): flat silhouette look for the DLF hook. Silent, 18 s, 1920x1080.
// Evening village + charpai visit  ->  slow dissolve to night, towers rise on the same field  ->  market value.
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {Dust, Fonts, Grain, H, Label, Peg, Sky, Stars, Sun, Vignette, W, ramp} from './kit';

export const DLF_TEST_FRAMES = 540;
const HORIZON = 770;

const TOWERS = [
  {x: 150, w: 120, h: 300}, {x: 300, w: 90, h: 430}, {x: 420, w: 150, h: 360}, {x: 610, w: 110, h: 520},
  {x: 750, w: 170, h: 410}, {x: 960, w: 100, h: 590}, {x: 1090, w: 150, h: 470}, {x: 1280, w: 120, h: 540},
  {x: 1430, w: 160, h: 380}, {x: 1620, w: 100, h: 460}, {x: 1740, w: 130, h: 310},
];

const Tower: React.FC<{i: number; x: number; w: number; h: number; start: number}> = ({i, x, w, h, start}) => {
  const f = useCurrentFrame();
  const p = ramp(f, start, start + 80);
  if (p <= 0) return null;
  const cols = Math.floor((w - 20) / 22), rows = Math.floor((h - 30) / 30);
  const lit = ramp(f, start + 50, start + 150);
  return (
    <g transform={`translate(0 ${(1 - p) * h})`}>
      <rect x={x} y={HORIZON - h} width={w} height={h + 4} fill="#141a24" />
      <rect x={x + w * 0.3} y={HORIZON - h - 26} width={w * 0.4} height={26} fill="#141a24" />
      <rect x={x + w * 0.48} y={HORIZON - h - 70} width={4} height={46} fill="#141a24" />
      {Array.from({length: cols * rows}, (_, k) => {
        const c = k % cols, r = Math.floor(k / cols), th = random(`w${i}-${k}`);
        if (th > 0.62) return null;
        const o = Math.max(0, Math.min(1, (lit - th) * 6)) * (0.75 + 0.25 * Math.sin(f / 30 + k));
        return <rect key={k} x={x + 12 + c * 22} y={HORIZON - h + 18 + r * 30} width={11} height={15} fill="#ffcf73" opacity={o} />;
      })}
    </g>
  );
};

const Hut: React.FC<{x: number; s?: number}> = ({x, s = 1}) => (
  <g transform={`translate(${x} ${HORIZON}) scale(${s})`} fill="#2a1d14">
    <rect x={-60} y={-62} width={120} height={66} />
    <path d="M-78 -58 L0 -112 L78 -58Z" />
    <rect x={-12} y={-40} width={24} height={44} fill="#4a2f1a" />
  </g>
);

const Tree: React.FC<{x: number; s?: number}> = ({x, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${HORIZON + 6}) scale(${s})`} fill="#241a12">
      <path d="M-9 0 L-5 -150 L5 -150 L9 0Z" />
      <g transform={`rotate(${Math.sin(f / 45) * 1.2} 0 -150)`}>
        <circle cx={0} cy={-205} r={78} /><circle cx={-62} cy={-170} r={52} /><circle cx={64} cy={-172} r={56} /><circle cx={-10} cy={-262} r={50} />
      </g>
    </g>
  );
};

const Charpai: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={330} height={13} rx={4} fill="#5a3b20" />
    {Array.from({length: 15}, (_, i) => <rect key={i} x={12 + i * 21} y={2} width={3} height={9} fill="#c9a36a" opacity={0.7} />)}
    <rect x={8} y={12} width={10} height={58} fill="#3f2914" /><rect x={312} y={12} width={10} height={58} fill="#3f2914" />
  </g>
);

const Hookah: React.FC<{x: number; y: number; smoke: number}> = ({x, y, smoke}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={-16} rx={20} ry={17} fill="#6b4a25" />
      <rect x={-4} y={-74} width={8} height={48} fill="#3f2914" />
      <rect x={-11} y={-86} width={22} height={13} rx={3} fill="#7a2e1c" />
      {Array.from({length: 7}, (_, i) => {
        const t = ((f + i * 17) % 120) / 120;
        return <circle key={i} cx={Math.sin(t * 5 + i) * 14 + t * 22} cy={-92 - t * 150} r={8 + t * 24} fill="#f6ead0" opacity={(1 - t) * 0.16 * smoke} style={{filter: 'blur(6px)'}} />;
      })}
    </g>
  );
};

export const DlfHookTest: React.FC = () => {
  const f = useCurrentFrame();
  const night = ramp(f, 230, 340);
  const people = ramp(f, 225, 285, 1, 0);
  // visitor walks in, then sits on the charpai
  const vx = ramp(f, 10, 128, 1640, 1215);
  const walk = ramp(f, 10, 30) * ramp(f, 116, 132, 1, 0);
  const sit = ramp(f, 134, 156);
  const zoom = ramp(f, 0, DLF_TEST_FRAMES, 1, 1.07, (t) => t);
  const dark = ramp(f, 395, 440);
  const num = ramp(f, 420, 480, 0, 1.8);
  const numO = ramp(f, 410, 432);

  return (
    <AbsoluteFill style={{background: '#0b0806'}}>
      <Fonts />
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '52% 68%'}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4a26" /><stop offset="0.25" stopColor="#3a2715" /><stop offset="1" stopColor="#120b06" /></linearGradient>
            <linearGradient id="groundN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2420" /><stop offset="1" stopColor="#07060a" /></linearGradient>
          </defs>
          <Sky night={night} />
          <Stars opacity={night * 0.9} />
          <Sun x={1420} y={ramp(f, 0, 340, 640, 760, (t) => t)} opacity={1 - night * 0.85} rays={1 - night} />
          {/* far ridge */}
          <path d={`M0 ${HORIZON} L0 720 Q260 670 520 716 Q820 690 1100 724 Q1400 684 1700 718 L1920 700 L1920 ${HORIZON}Z`} fill="#5b4a33" opacity={0.75 - night * 0.35} />
          {TOWERS.map((t, i) => <Tower key={i} i={i} {...t} start={268 + ((i * 5) % 11) * 9} />)}
          {/* city glow behind the towers */}
          <ellipse cx={960} cy={HORIZON} rx={1100} ry={210} fill="#ffb24d" opacity={ramp(f, 330, 420) * 0.22} style={{filter: 'blur(60px)'}} />
          <Hut x={300} /><Hut x={470} s={0.8} /><Hut x={1640} s={0.9} />
          <Tree x={640} />
          <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="url(#ground)" />
          <rect x={0} y={HORIZON} width={W} height={H - HORIZON} fill="url(#groundN)" opacity={night} />
          {/* dry furrows */}
          {Array.from({length: 7}, (_, r) => Array.from({length: 16}, (_, c) => (
            <rect key={`${r}-${c}`} x={c * 130 - 40 + ((r * 53) % 90)} y={HORIZON + 26 + r * r * 5.2 + r * 12} width={56 + r * 9} height={3 + r * 0.5} rx={2} fill="#1c120a" opacity={0.35} />
          )))}
          <g transform="translate(1100 985) scale(1.75) translate(-1100 -952)">
          <Charpai x={980} y={880} />
          <Hookah x={940} y={952} smoke={people} />
          <g opacity={people}>
            {/* villager, already seated */}
            <Peg x={1060} footY={884} h={92} body="#b9a27a" turban="#c9432e" seed={2} />
            {/* visitor: white kurta, shawl; walks in, then sits */}
            <Peg x={vx} footY={950 - sit * 66} h={150 - sit * 54} body="#f1ead9" shawl="#8f7a5a" walk={walk} seed={5} />
          </g>
          </g>
          <Dust />
        </svg>
      </AbsoluteFill>

      <AbsoluteFill style={{background: '#06050a', opacity: dark * 0.62}} />
      <Vignette />

      <Label title="Gurgaon ka ek gaon" sub="SHAAM KA WAQT" from={24} to={150} />
      <Label title="Chaach. Hookah. Haal-chaal." sub="ZAMEEN KA NAAM TAK NAHI" from={160} to={250} />
      <Label title="Wahi zameen. Aaj." from={318} to={405} />

      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: numO}}>
        <div style={{fontFamily: 'DMSerif', fontSize: 168, color: '#ffd98a', textShadow: '0 4px 40px rgba(0,0,0,.8)', transform: `translateY(${(1 - numO) * 18}px)`}}>
          Rs {num.toFixed(1)} lakh crore
        </div>
        <div style={{width: 420 * ramp(f, 440, 485), height: 5, background: '#f08a24', margin: '8px 0 22px'}} />
        <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 32, color: '#fff3d6', letterSpacing: 1, opacity: ramp(f, 455, 480)}}>
          DLF market value · approx · Nov 2026
        </div>
      </AbsoluteFill>

      <Grain />
      <AbsoluteFill style={{background: '#000', opacity: Math.max(ramp(f, 0, 26, 1, 0), ramp(f, DLF_TEST_FRAMES - 20, DLF_TEST_FRAMES - 1))}} />
    </AbsoluteFill>
  );
};
