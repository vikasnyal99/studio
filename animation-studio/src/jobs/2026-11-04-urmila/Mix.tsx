import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {Puppet, act, wave} from '../../puppet/Puppet';
import {Fire, Fireflies, Layer, Mist, Stars, nidraWide, FIRE, LakshmanClose, NidraClose} from './PuppetTest';
import {FPS, K1, KeyShot, PoseImg, RIG, k} from './StyleTest';

// The user's pick (7 Nov): a MIX. Urmila 19.8-40.2 s (span 0-20.4 s), 612 frames, 1080x1920.
//   0.0-4.3  AniDoc painted keyframe: tilt up from Lakshman to Nidra Devi forming (hair/veils flutter, embers)
//   4.3-7.0  wide, pose drawings only (one face throughout): the bow arm bends forward on the mesh, smear to
//            "bow going down", smear to namaste
//   7.0-20.4 the lip-sync close-ups the user liked (Lakshman, then Nidra) from the puppet test
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CUT1 = 4.3;

const Open: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cam = {s: k(t, [0, 1.6, 3.4, 4.3], [1.45, 1.45, 1.08, 1.1]), x: k(t, [0, 1.6, 3.4], [240, 225, 0]), y: k(t, [0, 1.6, 3.4, 4.3], [-425, -410, 40, 34])};
  const reveal = k(t, [1.5, 3.0], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <KeyShot src="doc/2026-11-04-urmila/style/anidoc_k1.png" t={t} life={K1} cam={cam} fire={[930, 1290]} />
      <Stars t={t} cx={700} cy={620} r={480} n={60} o={reveal} seed="ad1" swirl={0.25} />
      <Fireflies t={t} n={14} seed="adf" />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

const Wide: React.FC = () => {
  const t = useCurrentFrame() / FPS + CUT1; // span time
  const bow = act(t, 4.45, 5.1, 0, 1, 0.12, 0.1) * 18;  // forearm + bow tip forward (wind-up, overshoot, settle)
  const nod = act(t, 4.6, 5.15, 0, 1, 0.1, 0.1) * 7;
  const swap1 = k(t, [5.1, 5.24], [0, 1]);
  const swap2 = k(t, [5.78, 5.94], [0, 1]);
  const smear = (a: number) => Math.sin(a * Math.PI) * 6;
  const foot = [RIG.x + (410 - 300) * RIG.s, RIG.y + (480 - 20) * RIG.s];
  const ps = 1.43 * RIG.s;
  const cam = k(t, [CUT1, 7], [1.1, 1.16]);
  const flash = interpolate(t, [CUT1, CUT1 + 0.25], [0.5, 0], cl);
  const grade = `brightness(0.74) saturate(0.85) hue-rotate(-6deg) drop-shadow(10px 4px 14px rgba(255,140,50,${0.22 + 0.08 * noise2D('rim', t * 5, 0)})) drop-shadow(-6px -4px 22px rgba(140,170,255,0.4))`;
  return (
    <AbsoluteFill style={{background: '#0E1A2E', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${cam})`, transformOrigin: '50% 62%'}}>
        <Layer src="bg3_clearing.png" t={t} depth={1} />
        <Mist t={t} y={1000} o={0.32} />
        <Fire t={t} x={FIRE[0]} y={FIRE[1]} s={0.55} />
        <Stars t={t} cx={760} cy={720} r={260} n={70} o={interpolate(t, [6, 7], [1, 0.6], cl)} seed="form" swirl={0.6} />
        <div style={{position: 'absolute', left: 500, top: 380, width: 520, height: 820, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(150,180,255,0.35), rgba(150,180,255,0) 70%)', mixBlendMode: 'screen'}} />
        <Puppet root={nidraWide(t)} x={760} y={420 + wave(t, 10, 4)} scale={0.62} style={{opacity: 0.95, filter: 'brightness(0.9) drop-shadow(0 0 20px rgba(160,190,255,0.8))'}} />
        <div style={{position: 'absolute', left: foot[0] - 230, top: foot[1] - 30, width: 460, height: 70, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,0.6), rgba(0,0,0,0) 70%)'}} />
        <div style={{position: 'absolute', left: foot[0] - 205 * ps, top: foot[1] - 905 * ps, width: 0, height: 0, transform: `scale(${ps})`, transformOrigin: '0 0', filter: grade}}>
          {swap1 < 1 && <PoseImg i={0} t={t} opacity={1 - swap1} blur={smear(swap1)} bow={bow} nod={nod} />}
          {swap1 > 0 && swap2 < 1 && <PoseImg i={1} t={t} opacity={swap1 * (1 - swap2)} blur={smear(swap1) + smear(swap2)} />}
          {swap2 > 0 && <PoseImg i={2} t={t} opacity={swap2} blur={smear(swap2)} />}
        </div>
        <Fireflies t={t} />
        <Layer src="bg4_ferns.png" t={t} depth={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45))'}} />
      <AbsoluteFill style={{background: 'rgba(170,200,255,1)', opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};

export const UrmilaMix: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={129}><Open /></Sequence>
    <Sequence from={129} durationInFrames={81}><Wide /></Sequence>
    <Sequence from={210} durationInFrames={228}><LakshmanClose /></Sequence>
    <Sequence from={438} durationInFrames={174}><NidraClose /></Sequence>
    <Audio src={staticFile('puppet/urmila/span.wav')} />
  </AbsoluteFill>
);
