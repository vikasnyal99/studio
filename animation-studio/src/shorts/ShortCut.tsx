import React, {createContext, useContext} from 'react';
import {VG, VGraphic} from './VGraphic';
import {
  AbsoluteFill, CalculateMetadataFunction, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// A 9:16 Short cut out of a finished 16:9 video-studio video (see .claude/skills/shorts-from-video).
// pieces: spans of the source in its own seconds, played back to back. modes: source spans where the speaker is on
// camera ("face" fills the frame around them); everything else is shown whole ("fit") over a blurred copy.
// captions: [source second, text] in Roman Hinglish, <b>..</b> gold.

export type ShortSpec = {
  video: string;
  pieces: [number, number][];
  title: string;
  captions: [number, string][];
  modes?: [number, number, 'face'][];
  facePos?: string;
  cta?: string;
  badge?: string;
  // 'stack': full 16:9 frame on top + a slow-moving close-up of the same shot below (no plain crop)
  layout?: 'stack' | 'reframe';
  // close-up framing for the lower panel from a source second on: [sec, x%, y%, zoom]
  focus?: [number, number, number, number][];
  kicker?: string;
  // 'reframe' layout: per-shot direction from a source second on (see ReframePiece)
  //  {t, m:'fill', x, y, z, x2?, y2?, z2?}  full 9:16 window on the shot, moving (x,y,z) -> (x2,y2,z2); z>=1
  //  {t, m:'split', a:[x,y,z], b:[x,y,z]}   two stacked windows on two parts of the same shot
  //  {t, m:'card', lines:[[text, size, color?]]}  native vertical text over the blurred shot
  shots?: Shot[];
  // folder under public/ holding images + icons/ for 'v' shots (scripts/shorts.mjs fills it)
  imgBase?: string;
};

export type Shot = {t: number; m: 'fill' | 'split' | 'card' | 'fit' | 'v' | 'frame'; g?: VG; h?: number; cap?: [string, string, number]; x?: number; y?: number; z?: number; x2?: number; y2?: number; z2?: number;
  a?: [number, number, number]; b?: [number, number, number]; lines?: [string, number, string?][]; label?: string; dim?: boolean};

const FPS = 30;
// elegant pacing (user, 13 Nov 2026): no hard cuts — piece joins dissolve, face<->screen and shot changes cross-fade
const XF = 14; // frames of dissolve between pieces
const MODE_FADE = 0.7; // s of cross-fade when switching face <-> fit
const SHOT_FADE = 16; // frames of cross-fade between reframe shots
const smooth = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const VolCtx = createContext<((f: number) => number) | number>(1);
const GOLD = '#e8b34b';
const total = (s: ShortSpec) => s.pieces.reduce((a, [f, t]) => a + (t - f), 0);

const Fonts: React.FC = () => (
  <style>{`
    @font-face{font-family:Inter;src:url(${staticFile('fonts/Inter.ttf')});font-weight:100 900}
    @font-face{font-family:Bang;src:url(${staticFile('fonts/Bangers-Regular.ttf')})}
    @font-face{font-family:DMSerif;src:url(${staticFile('fonts/DMSerifDisplay-Regular.ttf')})}
  `}</style>
);

const faceK = (s: ShortSpec, srcT: number) => Math.max(0, ...(s.modes ?? []).map(([a, b]) =>
  Math.min(smooth((srcT - (a - MODE_FADE / 2)) / MODE_FADE), 1 - smooth((srcT - (b - MODE_FADE / 2)) / MODE_FADE))));

const Piece: React.FC<{s: ShortSpec; from: number; len: number}> = ({s, from, len}) => {
  const f = useCurrentFrame();
  const vol = useContext(VolCtx);
  const srcT = from + f / FPS;
  const fk = faceK(s, srcT);
  const src = staticFile(s.video);
  const start = Math.round(from * FPS);
  // slow push on the framed 16:9 picture so it never sits dead still
  const push = 1 + 0.035 * Math.min(1, f / Math.max(1, (len + XF / FPS) * FPS));
  return (
    <AbsoluteFill>
      <OffthreadVideo src={src} startFrom={start} volume={vol} style={{position: 'absolute', width: 2, height: 2, opacity: 0}} />
      {fk < 1 ? (
        <AbsoluteFill style={{opacity: 1 - fk}}>
          <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(36px) brightness(0.8) saturate(1.3)', transform: 'scale(1.3)'}} />
          <AbsoluteFill style={{top: 640, height: 608, bottom: 'auto', overflow: 'hidden'}}>
            <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${push})`}} />
          </AbsoluteFill>
          <AbsoluteFill style={{top: 640, height: 608, bottom: 'auto', boxShadow: 'inset 0 0 0 3px rgba(232,179,75,0.35)'}} />
        </AbsoluteFill>
      ) : null}
      {fk > 0 ? (
        <AbsoluteFill style={{opacity: fk}}>
          <OffthreadVideo src={src} startFrom={start} muted
            style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.facePos ?? '56% 40%', transform: `scale(${1 + 0.03 * fk})`}} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const PW = 1000, PH = 562, PA = 500, PB = 1100;
const focusAt = (s: ShortSpec, srcT: number): [number, number, number, number] => {
  const fs = [...(s.focus ?? [])].sort((a, b) => a[0] - b[0]);
  const cur = [...fs].reverse().find((x) => x[0] <= srcT) ?? [0, 50, 45, 1.7];
  return cur;
};

const StackPiece: React.FC<{s: ShortSpec; from: number; len: number}> = ({s, from, len}) => {
  const f = useCurrentFrame();
  const vol = useContext(VolCtx);
  const srcT = from + f / FPS;
  const src = staticFile(s.video);
  const start = Math.round(from * FPS);
  const [fa, x, y, z] = focusAt(s, srcT);
  // drift slowly inside each focus span so the close-up never sits still
  const fs = [...(s.focus ?? [])].sort((a, b) => a[0] - b[0]);
  const nxt = fs.find((q) => q[0] > fa)?.[0] ?? from + len;
  const k = interpolate(srcT, [Math.max(fa, from), Math.max(nxt, fa + 0.1)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoom = z * (1 + 0.08 * k);
  const dx = (k - 0.5) * 3;
  const push = 1 + 0.03 * (f / Math.max(1, len * FPS));
  const single = z <= 0; // zoom 0 in focus = one centred panel (text cards, where a close-up would just repeat)
  const panel = (top: number, children: React.ReactNode) => (
    <div style={{position: 'absolute', left: (1080 - PW) / 2, top, width: PW, height: PH, borderRadius: 26, overflow: 'hidden',
      boxShadow: '0 18px 50px rgba(0,0,0,0.65), 0 0 0 3px rgba(232,179,75,0.55)'}}>{children}</div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.45) saturate(1.3)', transform: 'scale(1.25)'}} />
      </AbsoluteFill>
      {panel(single ? (PA + PB) / 2 : PA, <OffthreadVideo src={src} startFrom={start} volume={vol} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${push})`}} />)}
      {single ? null : panel(PB, <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${zoom})`, transformOrigin: `${x + dx}% ${y}%`}} />)}
    </AbsoluteFill>
  );
};

// window of a 1920x1080 frame inside a box: point (x%,y%) centred, zoom z over "cover", clamped to stay covered
const win = (bw: number, bh: number, x: number, y: number, z: number): React.CSSProperties => {
  // z < 1 shows more of the frame (narrow objects: coins, book pages) over the blurred fill
  const sc = Math.max(bw / 1920, bh / 1080) * z;
  const w = 1920 * sc, h = 1080 * sc;
  const left = w <= bw ? (bw - w) / 2 : Math.min(0, Math.max(bw - w, bw / 2 - (x / 100) * w));
  const top = h <= bh ? (bh - h) / 2 : Math.min(0, Math.max(bh - h, bh / 2 - (y / 100) * h));
  return {position: 'absolute', width: w, height: h, left, top, maxWidth: 'none'};
};

const ReframePiece: React.FC<{s: ShortSpec; from: number; len: number}> = ({s, from, len}) => {
  const f = useCurrentFrame();
  const vol = useContext(VolCtx);
  const srcT = from + f / FPS;
  const src = staticFile(s.video);
  const start = Math.round(from * FPS);
  const shots = [...(s.shots ?? [])].sort((a, b) => a.t - b.t);
  const i = Math.max(0, shots.findIndex((q, k) => q.t <= srcT && (k + 1 >= shots.length || shots[k + 1].t > srcT)));
  const bg = (
    <AbsoluteFill>
      <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(36px) brightness(0.35) saturate(1.2)', transform: 'scale(1.2)'}} />
    </AbsoluteFill>
  );
  // one shot's picture at source second t (shots before/after their span hold their end/start framing)
  const layer = (j: number) => {
    const sh: Shot = shots[j] ?? {t: 0, m: 'fill', x: 50, y: 50, z: 1};
    const end = j + 1 < shots.length ? shots[j + 1].t : from + len;
    const e = smooth((srcT - sh.t) / Math.max(0.1, end - sh.t));
    const lerp = (a: number, b: number | undefined) => a + ((b ?? a) - a) * e;
    const local = f - Math.round((sh.t - from) * FPS);
    if (sh.m === 'v' && sh.g) {
      return <VGraphic g={sh.g} srcT={srcT} base={s.imgBase ?? ''} video={s.video} startFrame={start} />;
    }
    if (sh.m === 'frame') {
      // real footage shown WHOLE (no crop, no zoom — user, 13 Nov 2026) in a designed vertical frame:
      // clean background, full-width 16:9 picture, context line (place/date + quote) under it
      const ck = sh.cap ? smooth((srcT - sh.cap[2]) / 0.5) : 0;
      return (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, #0c0e13 0%, #12151c 55%, #0c0e13 100%)'}}>
          <div style={{position: 'absolute', top: 548, left: 0, width: 1080, height: 4, background: GOLD, opacity: 0.8}} />
          <div style={{position: 'absolute', top: 552, left: 0, width: 1080, height: 608, overflow: 'hidden', background: '#000'}}>
            <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </div>
          <div style={{position: 'absolute', top: 1160, left: 0, width: 1080, height: 4, background: GOLD, opacity: 0.8}} />
          {sh.cap ? (
            <div style={{position: 'absolute', top: 1196, left: 60, right: 60, textAlign: 'center', fontFamily: 'Inter', opacity: ck, transform: `translateY(${(1 - ck) * 20}px)`}}>
              <div style={{fontWeight: 700, fontSize: 30, color: 'rgba(243,239,230,0.6)', letterSpacing: 1}}>{sh.cap[0]}</div>
              <div style={{fontWeight: 800, fontSize: 50, color: '#f3efe6', marginTop: 6}}
                dangerouslySetInnerHTML={{__html: sh.cap[1].replace(/<b>/g, `<span style="color:${GOLD}">`).replace(/<\/b>/g, '</span>')}} />
            </div>
          ) : null}
        </AbsoluteFill>
      );
    }
    if (sh.m === 'fit') {
      // real footage: whole 16:9 frame, full width, over its own blur; slow push
      const p = 1 + 0.04 * e;
      return (
        <AbsoluteFill style={{background: '#0b0d12'}}>
          {bg}
          <div style={{position: 'absolute', top: 640, left: 0, width: 1080, height: 608, overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 0 3px rgba(232,179,75,0.45)'}}>
            <OffthreadVideo src={src} startFrom={start} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${p})`}} />
          </div>
        </AbsoluteFill>
      );
    }
    if (sh.m === 'card') {
      return (
        <AbsoluteFill style={{background: '#0b0d12'}}>
          {sh.dim ? null : bg}
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', padding: '0 70px', gap: 18}}>
            {(sh.lines ?? []).map(([text, size, color], q) => {
              const p = spring({frame: local - q * 10, fps: FPS, config: {damping: 22, stiffness: 120}});
              return <div key={q} style={{fontFamily: 'Bang', fontSize: size, lineHeight: 1, color: color ?? '#f3efe6', textAlign: 'center', letterSpacing: 2,
                textShadow: '0 8px 30px rgba(0,0,0,0.9)', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>{text}</div>;
            })}
          </AbsoluteFill>
        </AbsoluteFill>
      );
    }
    if (sh.m === 'split') {
      // two stacked windows below the title band (470..1190, 1206..1920)
      const T1 = 470, H1 = 720, gap = 16, T2 = T1 + H1 + gap, H3 = 1920 - T2;
      const box = (top: number, h: number, [x, y, z]: [number, number, number], drift: number) => (
        <div style={{position: 'absolute', left: 0, top, width: 1080, height: h, overflow: 'hidden'}}>
          <OffthreadVideo src={src} startFrom={start} muted style={win(1080, h, x + drift * e, y, z * (1 + 0.05 * e))} />
        </div>
      );
      return (
        <AbsoluteFill style={{background: '#0b0d12'}}>
          {box(T1, H1, sh.a ?? [30, 50, 1.2], 1.5)}
          {box(T2, H3, sh.b ?? [70, 50, 1.2], -1.5)}
          <div style={{position: 'absolute', top: T1 + H1, left: 0, right: 0, height: gap, background: GOLD}} />
        </AbsoluteFill>
      );
    }
    const x = lerp(sh.x ?? 50, sh.x2), y = lerp(sh.y ?? 50, sh.y2), z = lerp(sh.z ?? 1, sh.z2 ?? (sh.z ?? 1) * 1.06);
    if (sh.h) {
      // window of height h (full width) from the bottom up, leaving the title band above it clean
      return (
        <AbsoluteFill style={{background: '#0b0d12'}}>
          <div style={{position: 'absolute', left: 0, top: 1920 - sh.h, width: 1080, height: sh.h, overflow: 'hidden',
            boxShadow: '0 20px 60px rgba(0,0,0,0.7), 0 0 0 3px rgba(232,179,75,0.45)'}}>
            <OffthreadVideo src={src} startFrom={start} muted style={win(1080, sh.h, x, y, z)} />
          </div>
        </AbsoluteFill>
      );
    }
    return (
      <AbsoluteFill style={{background: '#0b0d12', overflow: 'hidden'}}>
        {z < 1 ? bg : null}
        <OffthreadVideo src={src} startFrom={start} muted style={win(1080, 1920, x, y, z)} />
      </AbsoluteFill>
    );
  };
  const since = f - Math.round(((shots[i]?.t ?? 0) - from) * FPS);
  const fadeOld = i > 0 && since < SHOT_FADE && shots[i].t > from ? 1 - smooth(since / SHOT_FADE) : 0;
  return (
    <AbsoluteFill style={{background: '#0b0d12'}}>
      <OffthreadVideo src={src} startFrom={start} volume={vol} style={{position: 'absolute', width: 2, height: 2, opacity: 0}} />
      {layer(i)}
      {fadeOld > 0 ? <AbsoluteFill style={{opacity: fadeOld}}>{layer(i - 1)}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};

const PieceFade: React.FC<{first: boolean; children: React.ReactNode}> = ({first, children}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: first ? 1 : smooth(f / XF)}}>{children}</AbsoluteFill>;
};

export const ShortCut: React.FC<{spec: ShortSpec}> = ({spec: s}) => {
  const f = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const t = f / fps;
  // map captions from source time to short time
  const offs: number[] = [];
  s.pieces.reduce((a, [fr, to]) => (offs.push(a), a + (to - fr)), 0);
  const caps = s.captions
    .map(([src, text]) => {
      const i = s.pieces.findIndex(([a, b]) => src >= a - 0.05 && src < b);
      return i < 0 ? null : {at: offs[i] + Math.max(0, src - s.pieces[i][0]), text};
    })
    .filter((c): c is {at: number; text: string} => c !== null)
    .sort((a, b) => a.at - b.at);
  const cur = [...caps].reverse().find((c) => c.at <= t);
  const next = cur ? caps[caps.indexOf(cur) + 1] : undefined;
  // source second now (for the reframe shot list): captions hide while a native text card is up
  const srcNow = (() => { let acc = 0; for (const [a, b] of s.pieces) { if (t < acc + (b - a)) return a + (t - acc); acc += b - a; } return 0; })();
  const shotNow = [...(s.shots ?? [])].sort((a, b) => a.t - b.t).filter((q) => q.t <= srcNow).pop();
  const onCard = s.layout === 'reframe' && shotNow?.m === 'card';
  const showCap = cur && !onCard && t < (next ? next.at : cur.at + 2.5) && t < cur.at + 3.2;
  const pop = cur ? spring({frame: f - Math.round(cur.at * fps), fps, config: {damping: 24, stiffness: 160}}) : 0;
  const end = durationInFrames / fps;
  const ctaP = interpolate(t, [end - 2.4, end - 2.0], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const titleP = spring({frame: f, fps, config: {damping: 15}});
  return (
    <AbsoluteFill style={{background: '#0b0d12', fontFamily: 'Inter'}}>
      <Fonts />
      {s.pieces.map(([a, b], i) => {
        // each piece runs XF frames past its end under the next one, which dissolves in; audio crossfades in 5 frames
        const lenF = Math.round((b - a) * fps);
        const last = i === s.pieces.length - 1;
        const vol = (fr: number) => (i > 0 ? Math.min(1, fr / 5) : 1) * (fr <= lenF ? 1 : Math.max(0, 1 - (fr - lenF) / 5));
        return (
          <Sequence key={i} from={Math.round(offs[i] * fps)} durationInFrames={lenF + (last ? 0 : XF)}>
            <VolCtx.Provider value={vol}>
              <PieceFade first={i === 0}>
                {s.layout === 'reframe' ? <ReframePiece s={s} from={a} len={b - a} /> : s.layout === 'stack' ? <StackPiece s={s} from={a} len={b - a} /> : <Piece s={s} from={a} len={b - a} />}
              </PieceFade>
            </VolCtx.Provider>
          </Sequence>
        );
      })}
      {s.layout === 'reframe' && shotNow?.m !== 'v' ? <AbsoluteFill style={{top: 1250, background: 'linear-gradient(180deg, transparent, rgba(11,13,18,0.75) 45%)'}} /> : null}
      {/* title band */}
      {s.layout === 'stack' ? null : <AbsoluteFill style={{height: 520, bottom: 'auto', background: 'linear-gradient(180deg, rgba(11,13,18,0.92) 55%, transparent)'}} />}
      {s.kicker ? (
        <div style={{position: 'absolute', top: 92, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: titleP}}>
          <div style={{background: '#c62828', color: '#fff', fontWeight: 900, fontSize: 32, letterSpacing: 3, padding: '8px 24px', borderRadius: 8}}>{s.kicker}</div>
        </div>
      ) : null}
      <div style={{position: 'absolute', top: s.layout === 'stack' ? 168 : 150, left: 60, right: 60, textAlign: 'center', fontFamily: 'Bang', fontSize: 104, lineHeight: 1.02,
        color: '#f3efe6', letterSpacing: 2, textShadow: '0 6px 30px rgba(0,0,0,0.8)', transform: `scale(${0.8 + titleP * 0.2})`, opacity: s.layout ? titleP * (1 - ctaP) : titleP}}
        dangerouslySetInnerHTML={{__html: s.title.replace(/<b>/g, `<span style="color:${GOLD}">`).replace(/<\/b>/g, '</span>')}} />
      {s.badge ? (
        <div style={{position: 'absolute', top: 395, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: titleP}}>
          <div style={{background: '#d9574a', color: '#fff', fontWeight: 800, fontSize: 34, letterSpacing: 1.5, padding: '10px 26px', borderRadius: 40,
            boxShadow: '0 6px 24px rgba(0,0,0,0.5)'}}>{s.badge}</div>
        </div>
      ) : null}
      {/* captions */}
      {s.layout === 'stack' ? (
        <div style={{position: 'absolute', top: PA + PH + 8, height: PB - PA - PH - 16, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{width: 120, height: 4, borderRadius: 2, background: GOLD, opacity: 0.8}} />
        </div>
      ) : null}
      {showCap && cur && (s.layout || ctaP < 0.5) ? (
        <div style={{position: 'absolute', top: s.layout === 'stack' ? 1700 : s.layout === 'reframe' ? 1420 : 1300, left: 50, right: 50, textAlign: 'center', fontWeight: 900, fontSize: 70, lineHeight: 1.12, color: '#fff',
          textShadow: '0 4px 0 #000, 0 0 24px rgba(0,0,0,0.9)', WebkitTextStroke: '2px #000', transform: `scale(${0.95 + pop * 0.05})`, opacity: Math.min(1, 0.35 + pop)}}
          dangerouslySetInnerHTML={{__html: cur.text.replace(/<b>/g, `<span style="color:${GOLD}">`).replace(/<\/b>/g, '</span>')}} />
      ) : null}
      {/* source label for a reframed shot (crop can hide the original chip) */}
      {s.layout === 'reframe' && shotNow?.label && ctaP < 0.5 ? (
        <div style={{position: 'absolute', top: 1810, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{color: 'rgba(233,228,216,0.7)', fontWeight: 600, fontSize: 24, letterSpacing: 0.5, textShadow: '0 2px 6px #000'}}>{shotNow.label}</div>
        </div>
      ) : null}
      {/* progress bar */}
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 10, width: `${(t / end) * 100}%`, background: GOLD}} />
      {/* end card */}
      {ctaP > 0 ? (
        <div style={{position: 'absolute', ...(s.layout ? {top: 230} : {bottom: 190}), left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ctaP, transform: `translateY(${(1 - ctaP) * 40}px)`}}>
          <div style={{background: GOLD, color: '#111', fontWeight: 900, fontSize: 46, padding: '20px 40px', borderRadius: 60}}>{s.cta ?? 'Poora fact-check ▶ channel par'}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const shortMetadata: CalculateMetadataFunction<{spec: ShortSpec}> = ({props}) => ({
  durationInFrames: Math.max(1, Math.round(total(props.spec) * FPS)),
});

export const SHORT_DEMO: ShortSpec = {video: 'hero.jpg', pieces: [[0, 2]], title: 'Demo', captions: []};
