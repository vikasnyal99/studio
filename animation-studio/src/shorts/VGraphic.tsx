import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile} from 'remotion';

// Native 9:16 versions of video-studio's graphic scenes (person, card, timeline, icons, balance, chain, pills,
// collage, title, donut, stack) for Shorts. The data is the scene's own JSON from scenes.json (copied by
// scripts/shorts.mjs, images/icons copied into public/<base>/); times are source seconds of the finished video.
// Calm motion only (user, 13 Nov 2026): elements fade and rise gently, slow push on photos, no pops.

export type VG = Record<string, any> & {type: string};

const GOLD = '#e8b34b';
const CREAM = '#f3efe6';
const MUTED = 'rgba(243,239,230,0.62)';
const TOP = 500; // below title + badge
const BOT = 1390; // above captions
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

const html = (s: string) => ({__html: (s ?? '').replace(/<b>/g, `<span style="color:${GOLD}">`).replace(/<\/b>/g, '</span>')});

export const VGraphic: React.FC<{g: VG; srcT: number; base: string; video: string; startFrame: number}> = ({g, srcT, base, video, startFrame}) => {
  const A = (at: number | undefined, d = 0.55) => sm((srcT - (at ?? g.t)) / d);
  const rise = (k: number, px = 34): React.CSSProperties => ({opacity: k, transform: `translateY(${(1 - k) * px}px)`});
  const img = (f: string) => staticFile(`${base}/${f}`);
  const since = srcT - g.t;
  const push = 1 + Math.min(0.06, since * 0.006);
  const label = g.label ? (
    <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 5, color: GOLD, textTransform: 'uppercase', textAlign: 'center', ...rise(A(g.t + 0.1))}}>{g.label}</div>
  ) : null;
  const icon = (name: string, size: number, color = GOLD) => (
    <div style={{width: size, height: size, background: color, WebkitMaskImage: `url(${img(`icons/${name}.svg`)})`, WebkitMaskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center'}} />
  );
  const capChip = g.cap ? (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, ...rise(A(g.cap[2]))}}>
      <div style={{fontWeight: 700, fontSize: 30, color: MUTED, letterSpacing: 1}}>{g.cap[0]}</div>
      <div style={{fontWeight: 800, fontSize: 48, color: CREAM}} dangerouslySetInnerHTML={html(g.cap[1])} />
    </div>
  ) : null;
  const under = g.under ? (
    <div style={{fontWeight: 800, fontSize: 50, color: CREAM, textAlign: 'center', ...rise(A(g.under[1]))}} dangerouslySetInnerHTML={html(g.under[0])} />
  ) : null;
  // clean background (user, 13 Nov 2026: no blurred video behind the graphics)
  const bg = (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0c0e13 0%, #12151c 55%, #0c0e13 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 50% 52%, rgba(232,179,75,0.07), transparent 70%)'}} />
    </AbsoluteFill>
  );
  const area = (children: React.ReactNode, gap = 46) => (
    <div style={{position: 'absolute', top: TOP, height: BOT - TOP, left: 60, right: 60, display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center', gap}}>{children}</div>
  );
  let body: React.ReactNode = null;

  if (g.type === 'person') {
    const k = A(Math.min(g.at ?? g.t, g.t + 0.4), 0.8);
    body = area(<>
      <div style={{width: 720, height: 720, borderRadius: 28, overflow: 'hidden', boxShadow: `0 24px 60px rgba(0,0,0,0.7), 0 0 0 4px ${GOLD}`,
        ...rise(k, 50)}}>
        <Img src={img(g.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 22%', transform: `scale(${push})`}} />
      </div>
      <div style={{textAlign: 'center', ...rise(A(Math.min(g.at ?? g.t, g.t + 0.4) + 0.4))}}>
        <div style={{fontFamily: 'Bang', fontSize: 92, color: CREAM, letterSpacing: 2, lineHeight: 1}}>{g.name}</div>
        <div style={{fontWeight: 700, fontSize: 36, color: MUTED, marginTop: 10}}>{g.role}</div>
      </div>
      {capChip}
    </>, 34);
  } else if (g.type === 'card') {
    // article as a full page (user, 13 Nov 2026): white page under the title — outlet/date, the article's real
    // headline set large (g.headline, transcribed from the screenshot), then its photo/body crop (g.crop) full width
    const [w0, h0] = g.size ?? [1600, 1000];
    const [x0, y0, x1, y1] = g.crop ?? [0, 0, 1, 1];
    const sc = 1080 / ((x1 - x0) * w0);
    const ph = Math.min((y1 - y0) * h0 * sc, 820);
    const k = A(g.t, 0.7);
    const hl = g.headline as string | undefined;
    body = (
      <div style={{position: 'absolute', top: 470, left: 0, width: 1080, bottom: 0, background: '#fbfaf7', opacity: k,
        transform: `translateY(${(1 - k) * 60}px)`, display: 'flex', flexDirection: 'column'}}>
        <div style={{padding: '34px 56px 28px', ...rise(A(g.t + 0.3), 20)}}>
          {g.chip ? <div style={{fontWeight: 800, fontSize: 30, color: '#b03a2e', letterSpacing: 2, textTransform: 'uppercase'}}>{g.chip}</div> : null}
          {hl ? <div style={{fontFamily: 'DMSerif', fontSize: hl.length > 80 ? 58 : 66, lineHeight: 1.12, color: '#15171c', marginTop: 14}}>{hl}</div> : null}
        </div>
        <div style={{position: 'relative', width: 1080, height: ph, overflow: 'hidden', flexShrink: 0, borderTop: `6px solid ${GOLD}`}}>
          <Img src={img(g.img)} style={{position: 'absolute', width: w0 * sc, height: h0 * sc, left: -x0 * w0 * sc, top: -y0 * h0 * sc, maxWidth: 'none'}} />
        </div>
        {g.cap ? (
          <div style={{padding: '26px 56px', textAlign: 'center', ...rise(A(g.cap[2]))}}>
            <div style={{fontWeight: 700, fontSize: 28, color: '#8a8273'}}>{g.cap[0]}</div>
            <div style={{fontWeight: 900, fontSize: 46, color: '#15171c'}}
              dangerouslySetInnerHTML={{__html: (g.cap[1] ?? '').replace(/<b>/g, '<span style="color:#c0392b">').replace(/<\/b>/g, '</span>')}} />
          </div>
        ) : null}
      </div>
    );
  } else if (g.type === 'timeline') {
    const ev: any[] = g.events ?? [];
    body = area(<>
      {label}
      <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: ev.length > 3 ? 44 : 64, paddingLeft: 70, alignSelf: 'stretch', marginLeft: 70}}>
        <div style={{position: 'absolute', left: 20, top: 20, bottom: 20, width: 5, background: 'rgba(232,179,75,0.35)', borderRadius: 3,
          transformOrigin: 'top', transform: `scaleY(${A(g.t, 1.2)})`}} />
        {ev.map(([date, text, at, hot], i) => {
          const k = A(at);
          return (
            <div key={i} style={{position: 'relative', ...rise(k, 24)}}>
              <div style={{position: 'absolute', left: -66, top: 14, width: 36, height: 36, borderRadius: '50%', background: hot ? '#d9574a' : GOLD,
                boxShadow: `0 0 0 8px rgba(232,179,75,0.15)`}} />
              <div style={{fontWeight: 900, fontSize: 48, color: hot ? '#ff7a6b' : GOLD, letterSpacing: 2}}>{date}</div>
              <div style={{fontWeight: 800, fontSize: 70, color: CREAM, lineHeight: 1.1}}>{text}</div>
            </div>
          );
        })}
      </div>
    </>, 60);
  } else if (g.type === 'icons') {
    body = area(<>
      {label}
      <div style={{display: 'flex', flexDirection: 'column', gap: 34, alignSelf: 'stretch', marginLeft: 40}}>
        {(g.tiles ?? []).map(([ic, text, at]: [string, string, number], i: number) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 36, ...rise(A(at), 24)}}>
            <div style={{width: 176, height: 176, borderRadius: '50%', border: `4px solid ${GOLD}`, background: 'rgba(232,179,75,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{icon(ic, 86)}</div>
            <div style={{fontWeight: 800, fontSize: 72, color: CREAM, lineHeight: 1.1}}>{text}</div>
          </div>
        ))}
      </div>
      {under}
    </>, 60);
  } else if (g.type === 'balance') {
    const tilts: [number, number][] = g.tilt ?? [];
    let ang = 0;
    for (const [at, deg] of tilts) ang += (deg - ang) * A(at, 0.8);
    const side = ([ic, text, at]: [string, string, number]) => (
      <div style={{width: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...rise(A(at), 30)}}>
        <div style={{width: 190, height: 190, borderRadius: '50%', border: `4px solid ${GOLD}`, background: 'rgba(232,179,75,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon(ic, 92)}</div>
        <div style={{fontWeight: 800, fontSize: 62, color: CREAM, textAlign: 'center', lineHeight: 1.1}}>{text}</div>
      </div>
    );
    body = area(<>
      {label}
      <div style={{position: 'relative', width: 960, height: 120}}>
        <div style={{position: 'absolute', left: 60, right: 60, top: 40, height: 8, background: GOLD, borderRadius: 4, transform: `rotate(${ang}deg)`, opacity: A(g.t, 0.8)}} />
        <div style={{position: 'absolute', left: 476, top: 44, width: 8, height: 76, background: GOLD, opacity: A(g.t, 0.8)}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', width: 960, marginTop: -40}}>{side(g.left)}{side(g.right)}</div>
      {under}
    </>, 56);
  } else if (g.type === 'chain' || g.type === 'pills') {
    const items: [string, number][] = g.type === 'chain' ? g.nodes : g.pills;
    const sep = g.type === 'chain' ? '↓' : g.join ?? '';
    body = area(<>
      {label}
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
        {items.map(([text, at], i) => (
          <React.Fragment key={i}>
            {i > 0 && sep ? <div style={{fontWeight: 900, fontSize: 56, color: GOLD, opacity: A(at)}}>{sep}</div> : null}
            <div style={{border: `3px solid ${GOLD}`, borderRadius: 60, padding: '20px 54px', background: 'rgba(232,179,75,0.08)',
              fontWeight: 800, fontSize: 68, color: CREAM, textAlign: 'center', ...rise(A(at), 24)}}>{text}</div>
          </React.Fragment>
        ))}
      </div>
      {under}
    </>, 54);
  } else if (g.type === 'collage') {
    const ims: [string, number][] = g.imgs ?? [];
    body = area(<>
      <div style={{display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center'}}>
        {ims.map(([f, at], i) => (
          <div key={i} style={{width: 900, height: ims.length > 1 ? 400 : 700, borderRadius: 24, overflow: 'hidden', boxShadow: `0 20px 50px rgba(0,0,0,0.7), 0 0 0 4px ${GOLD}`, ...rise(A(at, 0.8), 40)}}>
            <Img src={img(f)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 25%', transform: `scale(${push})`}} />
          </div>
        ))}
      </div>
      {capChip}
    </>, 34);
  } else if (g.type === 'title') {
    body = area(<>
      {label}
      <div style={{fontFamily: 'Bang', fontSize: 120, lineHeight: 1.05, color: CREAM, textAlign: 'center', letterSpacing: 2, ...rise(A(g.at ?? g.t, 0.8), 40)}}
        dangerouslySetInnerHTML={html(g.title)} />
    </>, 40);
  } else if (g.type === 'donut') {
    // {type:'donut', center:'23/25', sub, parts:[[value, color, label, at]], at}
    const parts: [number, string, string, number][] = g.parts ?? [];
    const tot = parts.reduce((a, p) => a + p[0], 0);
    const R = 230, C = 2 * Math.PI * R;
    let acc = 0;
    const grow = A(g.at ?? g.t, 1.4);
    body = area(<>
      {label}
      <div style={{position: 'relative', width: 560, height: 560, opacity: A(g.t, 0.6)}}>
        <svg width={560} height={560} style={{transform: 'rotate(-90deg)'}}>
          <circle cx={280} cy={280} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={64} />
          {parts.map(([v, col], i) => {
            const len = (v / tot) * C * grow;
            const el = <circle key={i} cx={280} cy={280} r={R} fill="none" stroke={col} strokeWidth={64} strokeDasharray={`${len} ${C}`} strokeDashoffset={-acc * grow} />;
            acc += (v / tot) * C;
            return el;
          })}
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: 'Bang', fontSize: 150, color: CREAM, lineHeight: 1}}>{g.center}</div>
          {g.sub ? <div style={{fontWeight: 700, fontSize: 34, color: MUTED}}>{g.sub}</div> : null}
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 18, alignSelf: 'stretch', marginLeft: 120}}>
        {parts.map(([v, col, text, at], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, ...rise(A(at), 20)}}>
            <div style={{width: 34, height: 34, borderRadius: 8, background: col}} />
            <div style={{fontWeight: 900, fontSize: 56, color: CREAM, minWidth: 80}}>{v}</div>
            <div style={{fontWeight: 700, fontSize: 44, color: MUTED}}>{text}</div>
          </div>
        ))}
      </div>
    </>, 50);
  } else if (g.type === 'vclip') {
    // a 9:16 re-render of our own animation (e.g. Job-washhook-v), synced to the source scene time
    const off = Math.round(g.t * 30) - startFrame;
    return (
      <AbsoluteFill style={{background: '#0b0d12'}}>
        <Sequence from={Math.max(0, off)} layout="none">
          <OffthreadVideo src={img(g.src)} startFrom={Math.max(0, -off)} muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
        </Sequence>
      </AbsoluteFill>
    );
  } else if (g.type === 'stack') {
    // {type:'stack', lines:[[text, size, color?, at]]}
    body = area(<>
      {label}
      {(g.lines ?? []).map(([text, size, color, at]: [string, number, string | undefined, number], i: number) => (
        <div key={i} style={{fontFamily: 'Bang', fontSize: size, lineHeight: 1, color: color ?? CREAM, textAlign: 'center', letterSpacing: 2,
          textShadow: '0 8px 30px rgba(0,0,0,0.9)', ...rise(A(at), 30)}}>{text}</div>
      ))}
    </>, 26);
  }
  return (
    <AbsoluteFill style={{background: '#0b0d12', fontFamily: 'Inter'}}>
      {bg}
      {body}
      {g.credit ? <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 20, color: 'rgba(255,255,255,0.45)'}}>{g.credit}</div> : null}
    </AbsoluteFill>
  );
};
