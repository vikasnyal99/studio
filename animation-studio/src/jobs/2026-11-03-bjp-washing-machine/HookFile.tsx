import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, useCurrentFrame} from 'remotion';
import {C, clamp, Credit, Fonts, Grain, H, s, Sfx, Voice, W} from './HookCommon';

// Hook sample B — "Case file": top-down desk under a lamp. A dossier on an unnamed politician
// gets a CORRUPTION stamp, ED + CBI stamps, opens to raid "polaroids" (real clips) on a red-string
// board, then newspaper clippings slap down; camera pulls back to the whole board.

const desk = 'radial-gradient(ellipse at 50% 40%, #5a3d22 0%, #2b1a0d 55%, #0c0704 100%)';

const Stamp: React.FC<{at: number; text: string; color: string; x: number; y: number; r: number; size: number}> = ({at, text, color, x, y, r, size}) => {
  const f = useCurrentFrame() - s(at);
  if (f < 0) return null;
  const sc = interpolate(f, [0, 4, 7], [2.4, 0.95, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${sc})`,
      border: `${size * 0.08}px solid ${color}`, borderRadius: 14, padding: `${size * 0.05}px ${size * 0.25}px`, color,
      fontFamily: 'Inter', fontWeight: 900, fontSize: size, letterSpacing: 6, opacity: 0.88, mixBlendMode: 'multiply',
      maskImage: 'repeating-linear-gradient(35deg,#000 0 7px, rgba(0,0,0,.7) 7px 9px)', whiteSpace: 'nowrap'}}>{text}</div>
  );
};

const Polaroid: React.FC<{at: number; src: string; from: number; x: number; y: number; r: number; label: string}> = ({at, src, from, x, y, r, label}) => {
  const f = useCurrentFrame() - s(at);
  if (f < 0) return null;
  const k = interpolate(f, [0, 8], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 560, padding: '22px 22px 80px', background: '#f6f1e6',
      transform: `rotate(${r}deg) scale(${0.6 + 0.4 * k}) translateY(${(1 - k) * -200}px)`, opacity: k,
      boxShadow: '0 25px 50px rgba(0,0,0,.6)'}}>
      <div style={{width: 516, height: 300, overflow: 'hidden', background: '#000'}}>
        <OffthreadVideo src={H(src)} startFrom={s(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(.25) contrast(1.1)'}} />
      </div>
      <div style={{fontFamily: 'Kalam', fontSize: 50, color: '#222', textAlign: 'center', marginTop: 8}}>{label}</div>
      <div style={{position: 'absolute', left: 258, top: -14, width: 34, height: 34, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,#ff7a7a,#a10000)', boxShadow: '0 4px 6px rgba(0,0,0,.5)'}} />
    </div>
  );
};

const Clipping: React.FC<{at: number; img: string; x: number; y: number; r: number; w: number}> = ({at, img, x, y, r, w}) => {
  const f = useCurrentFrame() - s(at);
  if (f < 0) return null;
  const k = interpolate(f, [0, 6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, background: '#fff', padding: 10,
      transform: `rotate(${r}deg) scale(${1.6 - 0.6 * k})`, opacity: k, boxShadow: `0 ${10 + 30 * (1 - k)}px 40px rgba(0,0,0,.6)`,
      filter: 'sepia(.15)'}}>
      <Img src={H(img)} style={{width: '100%', display: 'block'}} />
    </div>
  );
};

export const HookFile: React.FC = () => {
  const frame = useCurrentFrame();
  // camera: start tight on folder, push on stamps, pull back wide for the board
  const cam = interpolate(frame, [0, s(W.ed), s(W.raid), s(W.media), s(10.6)], [1.35, 1.5, 1.0, 0.82, 0.72], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const camY = interpolate(frame, [0, s(W.raid), s(10.6)], [0, 0, 40], clamp);
  const hitK = Math.max(...[W.corruption, W.ed, W.cbi].map((t) => interpolate(frame - s(t), [0, 8], [1, 0], clamp)));
  const lamp = 0.85 + 0.05 * Math.sin(frame * 0.3);
  // folder opens (cover flips up) at RAID
  const open = interpolate(frame, [s(W.raid - 0.3), s(W.raid + 0.2)], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const string = interpolate(frame, [s(7.9), s(8.6)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Fonts />
      <Voice />
      <Sfx at={0} f="typing.wav" v={0.5} />
      <Sfx at={0} f="drone.wav" v={0.3} />
      <Sfx at={W.corruption} f="stamp.wav" v={1} />
      <Sfx at={W.ed} f="stamp.wav" v={1} />
      <Sfx at={W.cbi} f="stamp.wav" v={1} />
      <Sfx at={W.raid - 0.3} f="whoosh.wav" v={0.6} />
      <Sfx at={W.raid} f="shutter.wav" v={0.6} />
      <Sfx at={W.questioning} f="shutter.wav" v={0.6} />
      <Sfx at={8.6} f="hit.wav" v={0.5} />
      <Sfx at={9.2} f="hit.wav" v={0.5} />
      <Sfx at={9.8} f="hit.wav" v={0.5} />
      <Sfx at={9.5} f="riser.wav" v={0.5} />

      <AbsoluteFill style={{transform: `scale(${cam}) translateY(${camY}px) translate(${hitK * 10 * Math.sin(frame * 3)}px, ${hitK * 8 * Math.cos(frame * 2.6)}px)`}}>
        <AbsoluteFill style={{background: desk}} />
        {/* cork board area behind (visible when pulled back) */}
        <div style={{position: 'absolute', left: -300, top: -260, right: -300, bottom: -260, background: 'repeating-radial-gradient(circle at 30% 30%, #6b4a2b 0 2px, #5d3f22 2px 5px)', opacity: open}} />

        {/* red strings between polaroids */}
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {[[420, 300, 960, 560], [1500, 300, 960, 560], [420, 300, 1500, 300]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * string} y2={y1 + (y2 - y1) * string} stroke="#d01818" strokeWidth={5} />
          ))}
        </svg>

        {/* dossier */}
        <div style={{position: 'absolute', left: 960 - 430, top: 540 - 300, width: 860, height: 600, transformStyle: 'preserve-3d', perspective: 1600,
          transform: `scale(${1 - 0.35 * open}) translateY(${open * 160}px)`}}>
          {/* inner page */}
          <div style={{position: 'absolute', inset: 0, background: '#efe6d2', borderRadius: 6, boxShadow: '0 30px 70px rgba(0,0,0,.7)', padding: 50,
            fontFamily: 'Kalam', fontSize: 44, color: '#333'}}>
            <div style={{fontFamily: 'Inter', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#7a6a50'}}>CASE NOTES</div>
            <div style={{marginTop: 20}}>Aarop: corruption</div>
            <div>Agency: ED · CBI</div>
            <div>Status: ???</div>
          </div>
          {/* cover */}
          <div style={{position: 'absolute', inset: 0, borderRadius: 6, background: 'linear-gradient(160deg,#d9b77e,#b8935a)',
            transformOrigin: '50% 0%', transform: `rotateX(${open * 175}deg)`, backfaceVisibility: 'hidden', boxShadow: 'inset 0 0 60px rgba(80,50,10,.5)'}}>
            <div style={{position: 'absolute', left: 60, top: 50, fontFamily: 'Inter', fontWeight: 900, fontSize: 64, color: '#4a3415', letterSpacing: 8}}>CASE FILE</div>
            <div style={{position: 'absolute', left: 60, top: 140, fontFamily: 'Kalam', fontSize: 52, color: '#3b2a10'}}>Neta ji — "X"</div>
            {/* unnamed politician silhouette — not a real person */}
            <div style={{position: 'absolute', right: 70, top: 60, width: 220, height: 270, background: '#f2ead8', padding: 12, transform: 'rotate(4deg)', boxShadow: '0 8px 16px rgba(0,0,0,.35)'}}>
              <svg viewBox="0 0 100 120" width="100%" height="100%"><rect width="100" height="120" fill="#7d8796" />
                <circle cx="50" cy="45" r="22" fill="#1d222b" /><path d="M10 120 Q14 76 50 72 Q86 76 90 120Z" fill="#1d222b" />
                <text x="50" y="52" textAnchor="middle" fontSize="22" fill="#e6e9ef" fontWeight="900">?</text></svg>
            </div>
            <Stamp at={W.corruption} text="CORRUPTION" color={C.red} x={380} y={400} r={-12} size={92} />
            <Stamp at={W.ed} text="ED" color="#1f3fbf" x={180} y={520} r={8} size={70} />
            <Stamp at={W.cbi} text="CBI" color="#1f3fbf" x={700} y={500} r={-6} size={70} />
          </div>
        </div>

        {/* raid polaroids */}
        <Polaroid at={W.raid} src="v_sarnaik_raid.mp4" from={4} x={140} y={130} r={-7} label="Raid" />
        <Polaroid at={W.questioning} src="v_himanta_cbi.mp4" from={2} x={1220} y={130} r={6} label="Questioning" />

        {/* newspaper clippings */}
        <Clipping at={8.6} img="shot_hit_sarnaik_raid.png" x={-260} y={640} r={-9} w={760} />
        <Clipping at={9.2} img="shot_mp_sarma.png" x={1440} y={660} r={7} w={760} />
        <Clipping at={9.8} img="shot_fpj_mscb.png" x={560} y={820} r={-3} w={820} />
      </AbsoluteFill>

      {/* lamp light & caption */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,${lamp}) 95%)`, pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 70, top: 56, fontFamily: 'Inter', fontWeight: 800, fontSize: 46, color: C.cream,
        opacity: interpolate(frame, [5, 15, s(W.corruption)], [0, 1, 1], clamp), textShadow: '0 4px 12px #000'}}>
        Sochiye<span style={{color: C.gold}}>…</span>
      </div>
      {frame >= s(W.raid) && <Credit text={frame < s(8.6) ? 'Video: India TV · The Arup Edit / YouTube (excerpts)' : 'The Hitavada · Millennium Post · Free Press Journal'} />}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(frame, [s(10.35), s(10.6)], [0, 0.8], clamp)}} />
      <Grain frame={frame} o={0.06} />
    </AbsoluteFill>
  );
};
