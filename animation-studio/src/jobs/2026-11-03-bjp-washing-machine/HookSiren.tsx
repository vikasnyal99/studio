import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, useCurrentFrame} from 'remotion';
import {C, clamp, Credit, Fonts, Grain, H, s, Sfx, Voice, W} from './HookCommon';

// Hook sample A — "Breaking siren": kinetic news montage. Word slams on the narration beats,
// red/blue siren sweep, real raid clips in split screen, headline screenshots slapping in.

const Siren: React.FC<{frame: number; o?: number}> = ({frame, o = 1}) => {
  const p = (frame % 20) / 20;
  const red = p < 0.5;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: o * (0.35 + 0.25 * Math.sin(frame * 0.9)),
      background: red
        ? `radial-gradient(ellipse at 0% 50%, ${C.red} 0%, transparent 55%)`
        : `radial-gradient(ellipse at 100% 50%, ${C.blue} 0%, transparent 55%)`}} />
  );
};

const Slam: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({at, children, style}) => {
  const f = useCurrentFrame() - s(at);
  const sc = interpolate(f, [0, 5, 9], [3.2, 0.92, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const o = interpolate(f, [0, 3], [0, 1], clamp);
  return <div style={{position: 'absolute', transform: `scale(${sc})`, opacity: f < 0 ? 0 : o, ...style}}>{children}</div>;
};

const shake = (frame: number, hits: number[]) => {
  let a = 0;
  for (const h of hits) {
    const d = frame - s(h);
    if (d >= 0 && d < 10) a = Math.max(a, (10 - d) / 10);
  }
  return {x: a * 18 * Math.sin(frame * 3.3), y: a * 12 * Math.cos(frame * 2.7)};
};

const Clip: React.FC<{src: string; from: number; style?: React.CSSProperties; gray?: boolean; zoom?: number}> = ({src, from, style, gray, zoom = 1.08}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', overflow: 'hidden', ...style}}>
      <OffthreadVideo src={H(src)} startFrom={s(from)} muted
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom + f * 0.0015})`,
          filter: gray ? 'grayscale(1) contrast(1.3) brightness(.55)' : 'contrast(1.12) saturate(1.1)'}} />
    </div>
  );
};

const Paper: React.FC<{img: string; at: number; x: number; y: number; r: number; w: number}> = ({img, at, x, y, r, w}) => {
  const f = useCurrentFrame() - s(at);
  if (f < 0) return null;
  const k = interpolate(f, [0, 7], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `translate(${(1 - k) * 900}px, ${(1 - k) * -300}px) rotate(${r + (1 - k) * 25}deg) scale(${1 + (1 - k) * .4})`,
      boxShadow: '0 30px 60px rgba(0,0,0,.75)', border: '10px solid #fff', background: '#fff'}}>
      <Img src={H(img)} style={{width: '100%', display: 'block'}} />
    </div>
  );
};

export const HookSiren: React.FC = () => {
  const frame = useCurrentFrame();
  const sh = shake(frame, [W.corruption, W.ed, W.cbi, W.raid, W.questioning, 8.9, 9.4, 9.9]);
  const big = {fontFamily: 'Inter', fontWeight: 900, color: '#fff', letterSpacing: -2, textShadow: '0 10px 40px rgba(0,0,0,.8)'};
  const flash = (t: number) => interpolate(frame - s(t), [0, 1, 5], [0, 0.85, 0], clamp);
  const flashes = Math.max(flash(W.ed), flash(W.cbi), flash(W.raid), flash(W.questioning), flash(W.media));
  const endPush = interpolate(frame, [s(10.0), s(10.6)], [1, 1.25], clamp);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Fonts />
      <Voice />
      <Sfx at={0} f="heartbeat.wav" v={0.7} />
      <Sfx at={0} f="drone.wav" v={0.35} />
      <Sfx at={W.corruption} f="hit.wav" v={0.8} />
      <Sfx at={W.ed} f="stamp.wav" v={0.9} />
      <Sfx at={W.cbi} f="stamp.wav" v={0.9} />
      <Sfx at={W.raid} f="shutter.wav" v={0.7} />
      <Sfx at={W.questioning} f="shutter.wav" v={0.7} />
      <Sfx at={8.6} f="whoosh.wav" v={0.6} />
      <Sfx at={9.2} f="whoosh.wav" v={0.6} />
      <Sfx at={9.8} f="whoosh.wav" v={0.6} />
      <Sfx at={9.6} f="riser.wav" v={0.5} />

      <AbsoluteFill style={{transform: `translate(${sh.x}px,${sh.y}px) scale(${endPush})`}}>
        {/* 0 – 3.9: cash sting, dark; SOCHIYE → CORRUPTION */}
        <Sequence durationInFrames={s(W.ed)}>
          <Clip src="v_narada_cash.mp4" from={3} gray style={{inset: 0}} zoom={1.25} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 20%, #000 85%)'}} />
          <Slam at={0.15} style={{left: 0, right: 0, top: 300, textAlign: 'center'}}>
            <div style={{...big, fontSize: 70, fontWeight: 600, letterSpacing: 18, color: C.cream}}>SOCHIYE…</div>
          </Slam>
          <Slam at={W.corruption} style={{left: 0, right: 0, top: 420, textAlign: 'center'}}>
            <div style={{...big, fontSize: 210, color: C.red, letterSpacing: -6}}>CORRUPTION</div>
            <div style={{...big, fontSize: 64, fontWeight: 700, marginTop: -10}}>ke <span style={{color: C.gold}}>aarop</span></div>
          </Slam>
          <Credit text="Video: DD News / YouTube (excerpt) · Narada sting footage" />
        </Sequence>

        {/* 3.9 – 6.6: ED | CBI split */}
        <Sequence from={s(W.ed)} durationInFrames={s(W.raid - W.ed)}>
          <Clip src="v_sarnaik_raid.mp4" from={4} style={{left: 0, top: 0, width: 960, height: 1080}} />
          <Clip src="v_himanta_cbi.mp4" from={2} style={{left: 960, top: 0, width: 960, height: 1080}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.2), rgba(0,0,0,.65))'}} />
          <div style={{position: 'absolute', left: 952, top: 0, width: 16, height: 1080, background: C.red, boxShadow: `0 0 40px ${C.red}`}} />
          <Slam at={0.0} style={{left: 0, width: 960, top: 340, textAlign: 'center'}}>
            <div style={{...big, fontSize: 330, color: C.gold}}>ED</div>
          </Slam>
          <Slam at={W.cbi - W.ed} style={{left: 960, width: 960, top: 340, textAlign: 'center'}}>
            <div style={{...big, fontSize: 330, color: '#fff'}}>CBI</div>
          </Slam>
          <Slam at={W.ghar - W.ed} style={{left: 0, right: 0, top: 820, textAlign: 'center'}}>
            <div style={{display: 'inline-block', padding: '10px 34px', background: C.red, ...big, fontSize: 56}}>GHAR TAK PAHUNCHI</div>
          </Slam>
          <Credit text="Video: India TV · The Arup Edit / YouTube (excerpts)" />
        </Sequence>

        {/* 6.6 – 8.5: RAID → QUESTIONING quick cuts */}
        <Sequence from={s(W.raid)} durationInFrames={s(W.questioning - W.raid)}>
          <Clip src="v_sarnaik_son.mp4" from={1} style={{inset: 0}} zoom={1.15} />
          <Slam at={0} style={{left: 90, top: 760}}>
            <div style={{...big, fontSize: 170, color: C.red, background: 'rgba(0,0,0,.55)', padding: '0 30px'}}>RAID</div>
          </Slam>
          <Credit text="Video: India TV / YouTube (excerpt)" />
        </Sequence>
        <Sequence from={s(W.questioning)} durationInFrames={s(W.media - W.questioning)}>
          <Clip src="v_himanta_cbi.mp4" from={5} style={{inset: 0}} zoom={1.2} />
          <Slam at={0} style={{left: 90, top: 760}}>
            <div style={{...big, fontSize: 150, color: C.gold, background: 'rgba(0,0,0,.55)', padding: '0 30px'}}>QUESTIONING</div>
          </Slam>
          <Credit text="Video: The Arup Edit / YouTube (excerpt)" />
        </Sequence>

        {/* 8.5 – 10.6: headlines slap in over the TV debate */}
        <Sequence from={s(W.media)}>
          <Clip src="v_mn_ajit.mp4" from={2} gray style={{inset: 0}} zoom={1.1} />
          <Paper img="shot_hit_sarnaik_raid.png" at={0.1} x={120} y={110} r={-6} w={900} />
          <Paper img="shot_mp_sarma.png" at={0.7} x={860} y={200} r={5} w={900} />
          <Paper img="shot_fpj_mscb.png" at={1.3} x={420} y={470} r={-2} w={1000} />
          <Slam at={0.4} style={{left: 0, right: 0, top: 40, textAlign: 'center'}}>
            <div style={{display: 'inline-block', padding: '8px 30px', background: C.red, ...big, fontSize: 60, letterSpacing: 4}}>● HEADLINES</div>
          </Slam>
          <Credit text="The Hitavada · Millennium Post · Free Press Journal · Mirror Now" />
        </Sequence>
      </AbsoluteFill>

      <Siren frame={frame} o={frame < s(W.media) ? 1 : 0.6} />
      <AbsoluteFill style={{background: '#fff', opacity: flashes, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: C.red, opacity: interpolate(frame, [s(10.3), s(10.6)], [0, 0.6], clamp), mixBlendMode: 'multiply'}} />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};
