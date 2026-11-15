import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';

// Shared bits for the 10.6 s hook samples (BJP washing machine video, narration 0–10.6 s).
export const FPS = 30;
export const HOOK_FRAMES = 318; // 10.6 s — next scene in the video (k_corrupt) starts here
export const H = (f: string) => staticFile(`jobs/2026-11-03-bjp-washing-machine/hook/${f}`);
export const C = {saffron: '#FF9933', gold: '#FFD84A', red: '#FF2D2D', blue: '#2D7BFF', cream: '#F4EFE6', ink: '#0b0f17'};
export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const s = (sec: number) => Math.round(sec * FPS);

// word times (s) from timing/words.txt
export const W = {sochiye: 0.0, corruption: 2.1, ed: 3.9, cbi: 4.6, ghar: 5.4, raid: 6.6, questioning: 7.3, media: 8.5, headlines: 8.9, end: 10.6};

export const Fonts: React.FC = () => (
  <style>{`@font-face{font-family:Inter;src:url(${staticFile('fonts/Inter.ttf')});font-weight:100 900}
@font-face{font-family:Bang;src:url(${staticFile('fonts/Bangers-Regular.ttf')})}
@font-face{font-family:Kalam;src:url(${staticFile('fonts/Kalam-Bold.ttf')})}`}</style>
);

export const Sfx: React.FC<{at: number; f: string; v?: number}> = ({at, f, v = 0.6}) => (
  <Sequence from={s(at)} layout="none"><Audio src={H(f)} volume={v} /></Sequence>
);

export const Voice: React.FC = () => <Audio src={H('voice.wav')} volume={1} />;

export const Credit: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', right: 28, bottom: 18, fontFamily: 'Inter', fontWeight: 500, fontSize: 18,
    color: 'rgba(255,255,255,.75)', textShadow: '0 1px 4px #000'}}>{text}</div>
);

export const Grain: React.FC<{frame: number; o?: number}> = ({frame, o = 0.07}) => (
  <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none',
    backgroundImage: `repeating-radial-gradient(circle at ${(frame * 37) % 100}% ${(frame * 53) % 100}%, #fff 0 1px, transparent 1px 3px)`}} />
);
