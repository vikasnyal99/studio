import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';

// "BJP washing machine" metaphor shot (1920x1080, 30 fps): each leader card arrives grey with case tags,
// is sucked into the drum, spins, and comes out bright with a "relief?" tag. Political metaphor only.
// Props: items [{img, name, tags[], out}], per = seconds per item, title, note, credit.

export type WashItem = {img: string; name: string; tags: string[]; out: string};
export type WasherProps = {items: WashItem[]; per: number; title: string; note?: string; credit?: string; vertical?: boolean};

const FPS = 30;
const C = {bg1: '#0b0f17', bg2: '#1a1208', saffron: '#FF9933', gold: '#FFD84A', red: '#FF3B3B', green: '#3DDC84', cream: '#F4EFE6'};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const font = `@font-face{font-family:Inter;src:url(${staticFile('fonts/Inter.ttf')});font-weight:100 900}
@font-face{font-family:Bang;src:url(${staticFile('fonts/Bangers-Regular.ttf')})}`;

// 16:9 layout; the 9:16 version (vertical, for Shorts) moves the machine to the middle and scales it (VS)
let MX = 960, MY = 590;          // machine centre
let DOOR = {x: MX, y: MY + 60, r: 205};
const VS = 0.8;

const Machine: React.FC<{spin: number; shake: number; frame: number}> = ({spin, shake, frame}) => {
  const sx = shake * Math.sin(frame * 2.7) * 7, sy = shake * Math.cos(frame * 3.1) * 4;
  return (
    <div style={{position: 'absolute', left: MX - 330 + sx, top: MY - 380 + sy, width: 660, height: 800}}>
      {/* body */}
      <div style={{position: 'absolute', inset: 0, borderRadius: 46, background: 'linear-gradient(160deg,#ffffff 0%,#dfe3ea 55%,#b9c0cc 100%)',
        boxShadow: '0 40px 90px rgba(0,0,0,.7), inset 0 -18px 40px rgba(0,0,0,.18)'}} />
      {/* control panel */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150, borderRadius: '46px 46px 0 0', background: 'linear-gradient(180deg,#f7f8fb,#e3e6ec)', borderBottom: '4px solid #c3c9d3'}} />
      <div style={{position: 'absolute', left: 46, top: 38, padding: '10px 30px', borderRadius: 40, background: C.saffron, color: '#fff',
        fontFamily: 'Inter', fontWeight: 900, fontSize: 52, letterSpacing: 3, boxShadow: '0 6px 0 #c76a10'}}>BJP</div>
      {[0, 1].map((i) => (
        <div key={i} style={{position: 'absolute', left: 420 + i * 110, top: 40, width: 76, height: 76, borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%,#fff,#9aa3b1)', boxShadow: 'inset 0 -6px 10px rgba(0,0,0,.25)',
          transform: `rotate(${spin * (i ? -0.3 : 0.5)}deg)`}}>
          <div style={{position: 'absolute', left: 34, top: 6, width: 8, height: 26, borderRadius: 4, background: '#475063'}} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 290, top: 60, width: 100, height: 34, borderRadius: 8, background: '#10151d', color: C.green,
        fontFamily: 'Inter', fontWeight: 800, fontSize: 24, textAlign: 'center', lineHeight: '34px'}}>
        {spin > 1 ? 'WASH' : 'READY'}
      </div>
    </div>
  );
};

const Door: React.FC<{spin: number; shake: number; frame: number; inside?: React.ReactNode}> = ({spin, shake, frame, inside}) => {
  const sx = shake * Math.sin(frame * 2.7) * 7, sy = shake * Math.cos(frame * 3.1) * 4;
  const r = DOOR.r;
  return (
    <div style={{position: 'absolute', left: DOOR.x - r - 28 + sx, top: DOOR.y - r - 28 + sy, width: 2 * r + 56, height: 2 * r + 56, borderRadius: '50%',
      background: 'radial-gradient(circle,#e9edf3 60%,#8b94a3 100%)', boxShadow: '0 12px 30px rgba(0,0,0,.45)'}}>
      <div style={{position: 'absolute', left: 28, top: 28, width: 2 * r, height: 2 * r, borderRadius: '50%', overflow: 'hidden',
        background: '#0d2c45', boxShadow: 'inset 0 0 60px rgba(0,0,0,.9)'}}>
        {/* water swirl */}
        <div style={{position: 'absolute', inset: -60, transform: `rotate(${spin}deg)`,
          background: 'conic-gradient(from 0deg,#1b6fa8,#5fc3f0,#1b6fa8,#0f4c7a,#5fc3f0,#1b6fa8)', opacity: .85}} />
        {inside}
        {/* foam bubbles */}
        {Array.from({length: 26}, (_, i) => {
          const a = random(`a${i}`) * Math.PI * 2 + spin / 57;
          const d = 40 + random(`d${i}`) * (r - 50);
          const s = 10 + random(`s${i}`) * 34;
          return <div key={i} style={{position: 'absolute', left: r + Math.cos(a) * d - s / 2, top: r + Math.sin(a) * d - s / 2, width: s, height: s,
            borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%,rgba(255,255,255,.95),rgba(255,255,255,.25))', opacity: Math.min(1, spin / 400)}} />;
        })}
        {/* glass shine */}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(255,255,255,.35) 0%,rgba(255,255,255,0) 40%)'}} />
      </div>
    </div>
  );
};

const Card: React.FC<{item: WashItem; x: number; y: number; scale: number; rot: number; grey: number; tagsOn: number[]; outOn: number; glow: number}> =
  ({item, x, y, scale, rot, grey, tagsOn, outOn, glow}) => (
    <div style={{position: 'absolute', left: x - 170, top: y - 210, width: 340, height: 420, transform: `scale(${scale}) rotate(${rot}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', border: `8px solid ${glow > 0 ? C.cream : '#777'}`,
        boxShadow: glow > 0 ? `0 0 ${60 * glow}px ${C.gold}` : '0 20px 40px rgba(0,0,0,.6)', background: '#222'}}>
        <Img src={staticFile(item.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%',
          filter: `grayscale(${grey}) brightness(${1 - grey * 0.35}) contrast(${1 + grey * 0.1})`}} />
        {/* stains */}
        {grey > 0.05 && [0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: 30 + random(`sx${i}${item.name}`) * 220, top: 40 + random(`sy${i}${item.name}`) * 300,
            width: 70 + random(`sw${i}`) * 60, height: 50 + random(`sh${i}`) * 50, borderRadius: '50%', background: 'rgba(40,30,20,.55)',
            filter: 'blur(6px)', opacity: grey}} />
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '10px 14px', background: 'rgba(0,0,0,.72)', color: '#fff',
          fontFamily: 'Inter', fontWeight: 800, fontSize: 28, textAlign: 'center'}}>{item.name}</div>
      </div>
      {item.tags.map((t, i) => (
        <div key={t} style={{position: 'absolute', left: i % 2 ? 170 : -60, top: 40 + i * 92, padding: '6px 16px', border: `5px solid ${C.red}`, borderRadius: 10,
          color: C.red, background: 'rgba(0,0,0,.75)', fontFamily: 'Bang', fontSize: 44, letterSpacing: 1, whiteSpace: 'nowrap',
          transform: `rotate(${i % 2 ? 8 : -9}deg) scale(${tagsOn[i]})`, opacity: Math.min(1, tagsOn[i] * 1.5) * grey}}>{t}</div>
      ))}
      <div style={{position: 'absolute', left: 20, right: 20, top: -70, padding: '8px 10px', borderRadius: 12, background: C.green, color: '#062b12',
        fontFamily: 'Inter', fontWeight: 900, fontSize: 34, textAlign: 'center', transform: `scale(${outOn})`, opacity: outOn}}>{item.out}</div>
      {glow > 0 && Array.from({length: 8}, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const d = 230 + 40 * glow;
        return <div key={i} style={{position: 'absolute', left: 170 + Math.cos(a) * d - 20, top: 210 + Math.sin(a) * d - 20, width: 40, height: 40,
          color: C.gold, fontSize: 40, lineHeight: '40px', textAlign: 'center', opacity: glow, transform: `scale(${glow}) rotate(${glow * 90}deg)`}}>✦</div>;
      })}
    </div>
  );

export const Washer: React.FC<WasherProps> = ({items, per, title, note, credit, vertical}) => {
  const frame = useCurrentFrame();
  MX = vertical ? 540 : 960; MY = vertical ? 1000 : 590; DOOR = {x: MX, y: MY + 60, r: 205};
  // where the door really is on screen (the vertical machine group is scaled by VS around MX,MY)
  const dX = MX, dY = vertical ? MY + 60 * VS : DOOR.y;
  // card path: 16:9 left -> door -> right; 9:16 holds at the left/right edges beside the machine
  const P0 = vertical ? {fromX: -260, holdX: 190, y: 900, outX: 890, outY: 900, sc: 0.8} : {fromX: -250, holdX: 420, y: 560, outX: 1500, outY: 560, sc: 1};
  const P = per * FPS;
  const k = Math.min(items.length - 1, Math.floor(frame / P));
  const f = frame - k * P;                       // frame inside this item's cycle
  const item = items[k];
  const e = Easing.inOut(Easing.cubic);
  // phases (fractions of the cycle): 0-.22 arrive, .22-.36 into drum, .36-.68 spin, .68-.86 out, rest hold
  const t = f / P;
  const arrive = interpolate(t, [0, 0.2], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.4))});
  const suck = interpolate(t, [0.24, 0.36], [0, 1], {...clamp, easing: e});
  const out = interpolate(t, [0.68, 0.84], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.2))});
  const spinAmt = interpolate(t, [0.3, 0.42, 0.62, 0.72], [0, 1, 1, 0], clamp);
  const spin = frame * 6 + spinAmt * f * 34;
  const shake = spinAmt;
  const tagsOn = item.tags.map((_, i) => interpolate(t, [0.08 + i * 0.05, 0.14 + i * 0.05], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))}));

  let cx: number, cy: number, sc: number, rot: number, grey: number, glow = 0, outOn = 0, showOutside = true;
  if (t < 0.36) {
    cx = interpolate(arrive, [0, 1], [P0.fromX, P0.holdX]) + suck * (dX - P0.holdX);
    cy = interpolate(suck, [0, 1], [P0.y, dY]);
    sc = P0.sc - suck * (P0.sc - 0.32); rot = -8 + suck * 200; grey = 1;
  } else if (t < 0.68) {
    showOutside = false; cx = dX; cy = dY; sc = 0.38; rot = 0; grey = 1;
  } else {
    cx = interpolate(out, [0, 1], [dX, P0.outX]); cy = interpolate(out, [0, 1], [dY, P0.outY]);
    sc = 0.32 + out * (P0.sc - 0.32); rot = (1 - out) * -180 + 6; grey = 0; glow = out; outOn = interpolate(t, [0.8, 0.9], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  }
  const insideCard = !showOutside ? (
    <div style={{position: 'absolute', left: DOOR.r - 85, top: DOOR.r - 105, width: 170, height: 210, borderRadius: 12, overflow: 'hidden',
      transform: `rotate(${spin * 1.6}deg)`, border: '5px solid #ccc', opacity: .92}}>
      <Img src={staticFile(item.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%',
        filter: `grayscale(${1 - interpolate(t, [0.5, 0.66], [0, 1], clamp)})`}} />
    </div>
  ) : null;

  const titleIn = interpolate(frame, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 55%, ${C.bg2} 0%, ${C.bg1} 70%)`, overflow: 'hidden'}}>
      <style>{font}</style>
      {/* floor glow */}
      <div style={{position: 'absolute', left: MX - 500, top: MY + 380, width: 1000, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse,rgba(255,153,51,.35),rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${MX}px ${MY}px`, transform: vertical ? `scale(${VS})` : undefined}}>
      <Machine spin={spin} shake={shake} frame={frame} />
      <Door spin={spin} shake={shake} frame={frame} inside={insideCard} />
      {/* splash drops while spinning */}
      {spinAmt > 0.2 && Array.from({length: 14}, (_, i) => {
        const life = ((frame + i * 7) % 24) / 24;
        const a = random(`dr${i}`) * Math.PI * 2;
        return <div key={i} style={{position: 'absolute', left: DOOR.x + Math.cos(a) * (240 + life * 140), top: DOOR.y + Math.sin(a) * (240 + life * 140),
          width: 14, height: 14, borderRadius: '50%', background: '#8fd6ff', opacity: (1 - life) * spinAmt}} />;
      })}
      </div>
      {showOutside && <Card item={item} x={cx} y={cy} scale={sc} rot={rot} grey={grey} tagsOn={tagsOn} outOn={outOn} glow={glow} />}
      {/* earlier washed cards stacked on the right */}
      {items.slice(0, k).map((it, i) => (
        <div key={it.name} style={{position: 'absolute', left: (vertical ? 820 : 1600) + i * 26, top: (vertical ? 540 : 200) + i * 40, width: 170, height: 210, borderRadius: 12, overflow: 'hidden',
          border: `5px solid ${C.cream}`, transform: `rotate(${6 + i * 4}deg)`, boxShadow: `0 0 30px ${C.gold}`}}>
          <Img src={staticFile(it.img)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%'}} />
        </div>
      ))}
      {vertical ? null : <div style={{position: 'absolute', left: 70, top: 50, transform: `translateY(${(1 - titleIn) * -60}px)`, opacity: titleIn, fontFamily: 'Inter', fontWeight: 900,
        fontSize: 74, color: '#fff', letterSpacing: -1, textShadow: '0 6px 0 #000, 0 0 30px rgba(0,0,0,.8)'}} dangerouslySetInnerHTML={{__html: title}} />}
      {note && !vertical ? <div style={{position: 'absolute', left: 72, bottom: 46, fontFamily: 'Inter', fontWeight: 600, fontSize: 26, color: '#cfc7b8'}}>{note}</div> : null}
      {credit && !vertical ? <div style={{position: 'absolute', right: 40, bottom: 20, fontFamily: 'Inter', fontWeight: 500, fontSize: 17, color: '#a9a294'}}>{credit}</div> : null}
    </AbsoluteFill>
  );
};

const root = 'jobs/2026-11-03-bjp-washing-machine/';
const credit = 'Photos: President\'s Secretariat, PMO, Vice President\'s Secretariat / Wikimedia Commons · GODL-India';
export const WASH_HOOK: WasherProps = {
  per: 3.35, title: 'BJP ki <span style="color:#FF9933">washing machine</span>?', note: 'Opposition ka political metaphor', credit,
  items: [
    {img: root + 'himanta.jpg', name: 'Himanta Biswa Sarma', tags: ['CBI RAID', 'SARADHA'], out: 'Case thanda?'},
    {img: root + 'ajit.jpg', name: 'Ajit Pawar', tags: ['ED', 'MSC BANK'], out: 'Closure report'},
  ],
};
export const WASH_RECAP: WasherProps = {
  per: 3.43, title: 'Ek <span style="color:#FFD84A">common pattern</span>?', credit,
  items: [
    {img: root + 'himanta.jpg', name: 'Himanta Biswa Sarma', tags: ['CBI', 'SARADHA'], out: 'Assam CM'},
    {img: root + 'ajit.jpg', name: 'Ajit Pawar', tags: ['ED', 'EOW FIR'], out: 'Deputy CM'},
    {img: root + 'suvendu.jpg', name: 'Suvendu Adhikari', tags: ['NARADA', 'CBI FIR'], out: 'Sanction pending'},
  ],
};
