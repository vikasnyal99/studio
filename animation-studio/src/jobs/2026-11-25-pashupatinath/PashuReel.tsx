import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beat, PoseSteps} from '../../posesteps/PoseSteps';
import {Captions, Cue, DevaFont, MapPins, TitleCard} from '../../posesteps/Captions';

// PASHUPATINATH — "Kedarnath ke bail ka sir kahan hai?" (Panch Kedar Part 2), 9:16, 25 Nov 2026.
// Same look as Shakti Peeth v3 (user-approved): camera nearly still (zoom <= 1.04), motion from pose / expression
// steps (ChatGPT edits warped onto their base with scripts/align_edit.py), blinks (scripts/blink-patch.py, once per
// 3-4 s), and action beats with shake + soft, fitting SFX only where something happens (no thuds; user rule).
// Voice: the user's own recording (pashu.m4a), repeats cut + cleaned -> voice_full.wav. Times = voice times.
// Reused art from Panch Kedar: K1 (Kedarnath night), J1/J2 (Bheem leaps / grips), S1/S2 (bull sinks).

const A = 'doc/2026-11-25-pashupatinath/';
const LEAD = 0.4;
const v = (t: number) => LEAD + t;
const LAST_WORD = 73.2;
export const REEL_SECONDS = v(LAST_WORD) + 2.6;
const X = 0.45;

const GRIP = v(15.3), SINK = v(17.62), HEAD = v(24.9), TWIST = v(9.0), DEER = v(37.9), SNAP = v(46.45), LINGA = v(48.95);

const beats: Beat[] = [
  // 1 HOOK: Kedarnath at night (the hump is worshipped here) -> where did the head go?
  {from: 0, to: v(4.85) + X, base: A + 'K1.jpg', fadeIn: 0.4, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.42], [0.5, 0.4]]}},
  // 2 Pashupatinath + the old pujari: blink -> raised eyebrow, knowing smile on "ek twist"
  {from: v(4.85), to: v(11.2) + X, base: A + 'PT1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'PT1_blink.png', at: [v(5.9)]}],
    steps: [{at: TWIST, src: A + 'PT1_b.png', whole: true, blend: 0.3}],
    cam: {z: [1.0, 1.03], p: [[0.4, 0.45], [0.4, 0.45]]}},
  // 3 recap: Bheem leaps -> grips the bull's back (impact) -> the bull sinks into the earth
  {from: v(11.2), to: v(17.5) + X, base: A + 'J1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: GRIP, src: A + 'J2.jpg', whole: true, blend: 0.05}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.45], [0.5, 0.45]]},
    fx: {flash: [GRIP], shake: [{at: GRIP, amp: 22, dur: 0.6}], punch: [{at: GRIP, amt: 0.04}],
      dust: [{at: GRIP, x: 0.5, y: 0.7, n: 26}]}},
  {from: v(17.5), to: v(23.1) + X, base: A + 'S1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: v(19.2), src: A + 'S2.jpg', whole: true, blend: 0.4}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.5], [0.5, 0.5]]},
    fx: {rumble: [{from: SINK, to: v(21.4), amp: 4}], pebbles: [{from: SINK, to: v(20.8), x: 0.5, y: 0.74, w: 0.7}],
      glow: [{from: v(19.2), to: v(23.5), x: 0.5, y: 0.74, r: 420}]}},
  // 4 the head rises in Nepal: eyes open, light swells
  {from: v(23.1), to: v(28.4) + X, base: A + 'BH1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: HEAD, src: A + 'BH1_b.png', whole: true, blend: 0.5}],
    cam: {z: [1.0, 1.04], p: [[0.5, 0.35], [0.5, 0.32]]},
    fx: {rumble: [{from: v(23.4), to: v(25.6), amp: 2}], glow: [{from: v(23.4), to: v(28.8), x: 0.5, y: 0.3, r: 380, burst: HEAD}]}},
  // 5 "so for years people believed Pashupatinath was the head" -> back to the pujari, blinking
  {from: v(28.4), to: v(31.9) + X, base: A + 'PT1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'PT1_blink.png', at: [v(29.6)]}],
    cam: {z: [1.03, 1.0], p: [[0.4, 0.45], [0.4, 0.45]]}},
  // 6 Shiva and Parvati by the Bagmati (blink) -> flash -> two golden deer -> they lift their heads
  {from: v(31.9), to: v(41.3) + X, base: A + 'SP1.jpg', fadeIn: X, fadeOut: X,
    // v2 (user, 25 Nov): the couple held one pose too long -> they talk and are in love: Shiva speaks (hand gesture)
    // -> Parvati laughs, hand on his arm -> they hold hands, eyes on each other -> flash -> deer
    blinks: [{src: A + 'SP1_blink.png', at: [v(32.9)]}],
    steps: [
      {at: v(33.7), src: A + 'SP1_c.png', whole: true, blend: 0.35},
      {at: v(35.0), src: A + 'SP1_d.png', whole: true, blend: 0.35},
      {at: v(36.4), src: A + 'SP1_e.png', whole: true, blend: 0.4},
      {at: DEER, src: A + 'DE1.jpg', whole: true, blend: 0.25}, {at: v(39.7), src: A + 'DE1_b.png', whole: true, blend: 0.4}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.4], [0.5, 0.42]]},
    fx: {flash: [DEER], glow: [{from: DEER - 0.3, to: v(39.4), x: 0.5, y: 0.55, r: 480, burst: DEER}]}},
  // 7 the gods come (searching -> pointing) -> grab the stag's antler -> SNAP
  {from: v(41.3), to: v(43.8) + X, base: A + 'GO1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: v(42.7), src: A + 'GO1_b.png', whole: true, blend: 0.3}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.3], [0.5, 0.3]]}},
  {from: v(43.8), to: v(47.4) + X, base: A + 'GO2.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: SNAP, src: A + 'GO2_b.png', whole: true, blend: 0.04}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.45], [0.5, 0.45]]},
    fx: {shake: [{at: v(44.0), amp: 8, dur: 0.5}, {at: SNAP, amp: 26, dur: 0.7}], flash: [SNAP], punch: [{at: SNAP, amt: 0.05}],
      impact: [{at: SNAP, x: 0.45, y: 0.3}], glow: [{from: SNAP, to: v(47.8), x: 0.45, y: 0.3, r: 300, burst: SNAP}]}},
  // 8 the broken antler on the forest floor -> becomes the shivling
  {from: v(47.4), to: v(51.4) + X, base: A + 'HO1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: LINGA, src: A + 'HO1_b.png', whole: true, blend: 0.6}],
    cam: {z: [1.0, 1.04], p: [[0.5, 0.55], [0.5, 0.55]]},
    fx: {glow: [{from: v(47.4), to: v(51.8), x: 0.5, y: 0.6, r: 360, burst: LINGA}]}},
  // 9 Pashupatinath, lord of all creatures
  {from: v(51.4), to: v(56.6) + X, base: A + 'PT3.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.45], [0.5, 0.42]]},
    fx: {glow: [{from: v(51.6), to: v(57.0), x: 0.5, y: 0.42, r: 260}]}},
  // 10 so where is the head? a small temple in Bhaktapur: Doleshwar Mahadev
  {from: v(56.6), to: v(63.6) + X, base: A + 'DO1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.4], [0.5, 0.38]]}},
  // 11 the priest's aarti (blink -> lamp raised, eyes closed)
  {from: v(63.6), to: v(69.1) + X, base: A + 'RA1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'RA1_blink.png', at: [v(64.7)]}],
    steps: [{at: v(66.9), src: A + 'RA1_b.png', whole: true, blend: 0.4}],
    cam: {z: [1.0, 1.03], p: [[0.4, 0.42], [0.4, 0.42]]},
    fx: {glow: [{from: v(63.8), to: v(69.5), x: 0.72, y: 0.36, r: 200}]}},
  // 12 MAP: one bull across the Himalaya, two countries (pins ON the painted temples; camera still)
  {from: v(69.1), to: REEL_SECONDS, base: A + 'MAP1_fit.jpg', w: 1080, h: 1920, fadeIn: X, fadeOut: 0.8,
    cam: {z: [1.0, 1.0], p: [[0.5, 0.5], [0.5, 0.5]]}},
];

const C = (t: number, text: string): Cue => [v(t), text];
const cues: Cue[] = [
  C(0.40, 'केदारनाथ में शिव जी की पीठ'), C(1.7, 'की पूजा होती है,'), C(3.45, 'तो उनका सिर कहाँ गया?'),
  C(5.27, 'ज़्यादातर लोग कहते हैं,'), C(6.6, 'नेपाल के पशुपतिनाथ में।'), C(8.73, 'पर इस कहानी में भी एक ट्विस्ट है।'),
  C(11.68, 'महाभारत के बाद शिव जी'), C(13.0, 'बैल बनकर पांडवों से छुप गए थे,'), C(15.25, 'और भीम ने उनकी पीठ पकड़ ली थी।'),
  C(17.62, 'बैल धरती में समा गया,'), C(19.35, 'और उसके अंग'), C(20.37, 'हिमालय में अलग-अलग जगह प्रकट हुए।'),
  C(23.55, 'कहते हैं,'), C(24.6, 'उसका सिर नेपाल में निकला।'),
  C(26.6, 'इसलिए सालों तक लोग मानते रहे'), C(28.78, 'कि पशुपतिनाथ ही केदारनाथ का सिर है।'),
  C(32.54, 'पर पशुपतिनाथ की कहानी'), C(34.21, 'थोड़ा अलग है।'),
  C(35.85, 'एक बार शिव जी और माता पार्वती'), C(37.83, 'हिरण बनकर'), C(38.8, 'बागमती के किनारे जंगल में घूमने लगे।'),
  C(41.70, 'देवता उन्हें वापस ले जाने आए,'), C(43.93, 'और उन्होंने शिव जी के सींग पकड़ लिए।'),
  C(46.42, 'सींग टूट गया,'), C(47.67, 'और वही टूटा सींग'), C(48.91, 'शिवलिंग बनकर पूजा जाने लगा।'),
  C(51.64, 'इसलिए यहाँ शिव जी पशुपतिनाथ कहलाए,'), C(53.94, 'यानी सारे जीवों के स्वामी।'),
  C(56.95, 'तो केदारनाथ का सिर कहाँ है?'),
  C(59.25, 'नेपाल के भक्तपुर में'), C(60.5, 'एक छोटा सा मंदिर है,'), C(62.23, 'डोलेश्वर महादेव।'),
  C(64.00, '2009 में केदारनाथ के मुख्य पुजारी ने'), C(66.95, 'इसी मंदिर को केदारनाथ का सिर माना।'),
  C(69.35, ''), // map: pins + labels carry it
];
const KEYS = ['केदारनाथ', 'पशुपतिनाथ', 'शिव', 'सिर', 'पीठ', 'भीम', 'बैल', 'नेपाल', 'ट्विस्ट', 'हिरण', 'सींग', 'शिवलिंग',
  'डोलेश्वर', 'महादेव', 'देवता', '2009'];

// Pins ON the temples painted in MAP1 (1024x1536), shown full-width in MAP1_fit (1080x1620 at y offset 150)
const tp = (px: number, py: number) => ({x: px / 1024, y: (150 + (py * 1620) / 1536) / 1920});
const PINS = [
  {at: v(69.4), ...tp(125, 470), name: 'केदारनाथ', part: 'पीठ · भारत', side: 'right' as const},
  {at: v(70.5), ...tp(930, 918), name: 'डोलेश्वर', part: 'सिर · नेपाल', side: 'above' as const},
  {at: v(71.9), ...tp(852, 905), name: 'पशुपतिनाथ', part: 'टूटा सींग'},
];

const audio = [
  {src: A + 'voice_full.wav', at: LEAD, volume: 1},
  // "Stay the Course" Kevin MacLeod (incompetech.com), CC BY 4.0 - series music; ducked bed (make_bed.sh)
  {src: A + 'music_stay.wav', at: 0, volume: 1},
  // soft, fitting SFX only on the action beats
  {src: A + 'sfx/stomp.wav', at: GRIP - 0.02, volume: 0.3},     // Bheem lands on the bull
  {src: A + 'sfx/rumble.wav', at: SINK, volume: 0.45},          // the bull sinks into the earth
  {src: A + 'sfx/shimmer.wav', at: HEAD - 0.1, volume: 0.35},   // the head rises, eyes open
  {src: A + 'sfx/shimmer.wav', at: DEER - 0.2, volume: 0.4},    // Shiva + Parvati become deer
  {src: A + 'sfx/whoosh.wav', at: v(43.7), volume: 0.3},        // the gods swoop down
  {src: A + 'sfx/crack.wav', at: SNAP - 0.01, volume: 0.5},     // the antler snaps
  {src: A + 'sfx/shimmer.wav', at: LINGA - 0.2, volume: 0.35},  // the antler becomes the shivling
];

export const PashuReel: React.FC = () => (
  <AbsoluteFill>
    <DevaFont src={A + 'NotoSansDevanagari-Black.ttf'} />
    <PoseSteps beats={beats} audio={audio} />
    <MapPins pins={PINS} from={v(69.2)} to={REEL_SECONDS} />
    <TitleCard text="केदारनाथ के बैल का सिर कहाँ है?" from={0.15} to={v(4.7)} />
    <Captions cues={cues} end={v(LAST_WORD)} keys={KEYS} />
    <TitleCard text="एक बैल, दो देश।" from={v(LAST_WORD) + 0.2} to={REEL_SECONDS} y={0.75} size={78} />
  </AbsoluteFill>
);
