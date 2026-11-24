import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Devanagari reel captions for pose-step reels (Urmila / Barbarik look): one short chunk at a time in the lower third,
// bold white with a dark outline, key words in saffron-gold, a small pop-in. Also a top title and an end card.
// cues: [start s, text] in COMPOSITION time; a chunk lasts until the next cue (or `end`).

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export type Cue = [number, string];

export const DevaFont: React.FC<{src: string}> = ({src}) => (
  <style>{`@font-face{font-family:'NotoDevaBlack';src:url('${staticFile(src)}') format('truetype');font-weight:900;}`}</style>
);

const SHADOW = '0 0 2px #000, 0 0 2px #000, 0 3px 6px rgba(0,0,0,0.9), 0 0 18px rgba(0,0,0,0.55)';

const Words: React.FC<{text: string; keys: string[]}> = ({text, keys}) => (
  <>
    {text.split(' ').map((w, i) => {
      const bare = w.replace(/[,!?।.…]/g, '');
      const key = keys.some((k) => bare.startsWith(k));
      return <span key={i} style={{color: key ? '#FFC24A' : '#FFFFFF'}}>{w}{' '}</span>;
    })}
  </>
);

export const Captions: React.FC<{cues: Cue[]; end: number; keys: string[]; y?: number; size?: number}> = ({cues, end, keys, y = 0.74, size = 66}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const i = cues.findIndex((c, k) => t >= c[0] && t < (cues[k + 1]?.[0] ?? end));
  if (i < 0) return null;
  const [at, text] = cues[i];
  const pop = interpolate(t, [at, at + 0.09, at + 0.16], [0.86, 1.05, 1], cl);
  const o = interpolate(t, [at, at + 0.06], [0, 1], cl);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: `${y * 100}%`, width: '86%', textAlign: 'center', fontFamily: 'NotoDevaBlack',
        fontSize: size, lineHeight: 1.32, textShadow: SHADOW, opacity: o, transform: `scale(${pop})`}}>
        <Words text={text} keys={keys} />
      </div>
    </AbsoluteFill>
  );
};

export const TitleCard: React.FC<{text: string; from: number; to: number; y?: number; size?: number}> = ({text, from, to, y = 0.09, size = 64}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < from || t > to) return null;
  const o = interpolate(t, [from, from + 0.35, to - 0.4, to], [0, 1, 1, 0], cl);
  const s = interpolate(t, [from, from + 0.35], [0.92, 1], cl);
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: `${y * 100}%`, width: '88%', textAlign: 'center', fontFamily: 'NotoDevaBlack',
        fontSize: size, lineHeight: 1.25, color: '#FFE2A0', textShadow: SHADOW, opacity: o, transform: `scale(${s})`,
        padding: '18px 10px', background: 'linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0.0))', borderRadius: 24}}>
        {text}
      </div>
    </AbsoluteFill>
  );
};

// Place pins with names on a map frame: each pin lights up at its time (picture units of the visible frame 0..1).
export type Pin = {at: number; x: number; y: number; name: string; part: string; side?: 'left' | 'right' | 'center' | 'above'};
export const MapPins: React.FC<{pins: Pin[]; from: number; to: number}> = ({pins, from, to}) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const {width: W, height: H} = useVideoConfig();
  if (t < from || t > to) return null;
  const fade = interpolate(t, [to - 0.5, to], [1, 0], cl);
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {pins.map((p, i) => {
        if (t < p.at) return null;
        const a = t - p.at;
        const o = interpolate(a, [0, 0.15], [0, 1], cl);
        const ring = interpolate(a % 1.6, [0, 1.6], [0, 1], cl);
        const x = p.x * W, y = p.y * H;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%',
              border: '4px solid rgba(255,200,90,0.9)', opacity: o * (1 - ring), transform: `scale(${0.3 + ring})`}} />
            <div style={{position: 'absolute', left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: '50%', opacity: o,
              background: 'radial-gradient(circle, #FFF3C4 0%, #FFB938 55%, rgba(255,150,40,0) 75%)', boxShadow: '0 0 30px 10px rgba(255,180,60,0.7)'}} />
            <div style={{position: 'absolute', width: 520,
              left: p.side === 'left' ? x - 520 - 30 : p.side === 'right' ? x + 30 : Math.min(Math.max(x - 260, 10), W - 530), // keep labels on screen
              top: p.side === 'left' || p.side === 'right' ? y - 50 : p.side === 'above' ? y - 135 : y + 26,
              textAlign: p.side === 'left' ? 'right' : p.side === 'right' ? 'left' : 'center', fontFamily: 'NotoDevaBlack',
              opacity: o, textShadow: SHADOW, transform: `scale(${interpolate(a, [0, 0.12, 0.2], [0.8, 1.06, 1], cl)})`}}>
              <div style={{fontSize: 52, color: '#FFFFFF', lineHeight: 1.15}}>{p.name}</div>
              <div style={{fontSize: 38, color: '#FFC24A', lineHeight: 1.15}}>{p.part}</div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
