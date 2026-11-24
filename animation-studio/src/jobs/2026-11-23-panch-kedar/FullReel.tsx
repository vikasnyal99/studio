import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beat, PoseSteps} from '../../posesteps/PoseSteps';
import {Captions, Cue, DevaFont, MapPins, TitleCard} from '../../posesteps/Captions';
import VMAP from './voice_map.json';

// PANCH KEDAR — full 9:16 reel in the POSE-STEP look (user, 23 Nov 2026): painted frames, pose/expression steps on a locked
// background, shake / speed lines / impact / rumble on action, slow dissolves between scenes, Devanagari captions.
// Voice: locked "vikas" AI voice, ~/Desktop/voice-test-panch-kedar/8_panchkedar_vikas_FINAL.wav (public .../voice_full.wav).
// v(t) = composition time of voice time t (whisper word times on the final WAV, 23 Nov).

const A = 'doc/2026-11-23-panch-kedar/';
const LEAD = 0.4;
// Voice v2 (directed, 23 Nov): lines got slower + longer pauses. All times below are written in the OLD voice's clock;
// voice_map.json holds [old, new] anchor pairs (each line's start and end) and warp() maps old -> new piecewise linearly.
const ANCH = (VMAP as {anchors: [number, number][]}).anchors;
const warp = (t: number) => {
  if (t <= ANCH[0][0]) return t - ANCH[0][0] + ANCH[0][1];
  for (let i = 1; i < ANCH.length; i++) {
    const [o0, n0] = ANCH[i - 1], [o1, n1] = ANCH[i];
    if (t <= o1) return n0 + ((t - o0) / Math.max(1e-6, o1 - o0)) * (n1 - n0);
  }
  const [oL, nL] = ANCH[ANCH.length - 1];
  return nL + (t - oL);
};
const v = (t: number) => LEAD + warp(t);
export const REEL_SECONDS = v(65.4) + 2.2; // end card holds after the last word
const X = 0.45; // scene dissolve length (calm, user's transition rule)

// test section (Bheem realizes -> runs -> leaps -> sinks) = voice 29.6 .. 41.4, same timing as PoseTest
const T0 = 29.6, s = (x: number) => v(T0 + x);
const RUN_FROM = s(2.62), RUN_TO = s(3.72), STEP = 0.133;
const runSteps = Array.from({length: Math.ceil((RUN_TO - RUN_FROM) / STEP)}, (_, i) => ({
  at: RUN_FROM + i * STEP, src: A + (i % 2 ? 'R2.png' : 'R1.jpg'), whole: true, blend: 0.001,
}));
const IMPACT = s(4.02), GRIP = s(5.3), SINK1 = s(8.1), SINK2 = s(9.1), HOLD = s(10.96);

const beats: Beat[] = [
  // 1 HOOK 0.0-5.6: Kedarnath at night, lamps flicker, light pulse on the question
  {from: 0, to: v(5.5) + X, base: A + 'K1.jpg', fadeIn: 0.4, fadeOut: X,
    cam: {z: [1.12, 1.0], p: [[0.5, 0.55], [0.5, 0.5]]},
    fx: {glow: [{from: 0, to: v(5.6), x: 0.5, y: 0.62, r: 380, burst: v(3.8)}], heartbeat: [v(4.4)]}},
  // 2 BURDEN 5.6-10.6: Pandavas look back at the battlefield -> heads bowed
  {from: v(5.5), to: v(10.6) + X, base: A + 'B1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: v(8.3), src: A + 'B2.png', blend: 0.35}],
    cam: {z: [1.0, 1.1], p: [[0.5, 0.6], [0.5, 0.64]]}},
  // 3 MAHADEV 10.7-14.5: Pandavas look up at the peaks -> light burst, Mahadev in the clouds on "Mahadev"
  {from: v(10.6), to: v(14.5) + X, base: A + 'M1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: v(13.25), src: A + 'M2.jpg', whole: true, blend: 0.05}],
    cam: {z: [1.0, 1.08], p: [[0.5, 0.55], [0.5, 0.4]]},
    fx: {flash: [v(13.25)], punch: [{at: v(13.25), amt: 0.05}], shake: [{at: v(13.25), amp: 10, dur: 0.6}],
      glow: [{from: v(13.2), to: v(14.9), x: 0.5, y: 0.28, r: 600, burst: v(13.3)}]}},
  // 4 SHIVA REFUSES 14.6-17.0: facing -> turning away -> back turned into the mist
  {from: v(14.5), to: v(17.0) + X, base: A + 'SH1.jpg', fadeIn: X, fadeOut: X,
    // SH2 / SH3 came back redrawn (SH2 shifted 49 px): slow dissolves between whole frames read as him fading into the mist
    steps: [{at: v(15.4), src: A + 'SH2.jpg', whole: true, blend: 0.4}, {at: v(16.4), src: A + 'SH3.jpg', whole: true, blend: 0.5}],
    cam: {z: [1.06, 1.0], p: [[0.5, 0.42], [0.5, 0.45]]}},
  // 5 THE HERD 17.0-20.2: meadow, one glowing bull among the cattle
  {from: v(17.0), to: v(20.2) + X, base: A + 'H1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.15], p: [[0.5, 0.6], [0.5, 0.62]]},
    fx: {glow: [{from: v(18.3), to: v(20.6), x: 0.5, y: 0.6, r: 260}]}},
  // 6 BHEEM ASTRIDE 20.2-25.0: standing -> stepping -> legs on two hills (ground thuds)
  {from: v(20.2), to: v(25.0) + X, base: A + 'BH1.jpg', fadeIn: X, fadeOut: X,
    // BH2 was redrawn (65 %): whole swap hidden by the first ground thud; BH3 is locked to BH2 (overlay)
    steps: [{at: v(22.6), src: A + 'BH2.jpg', whole: true, blend: 0.08}, {at: v(24.0), src: A + 'BH3.png', blend: 0.1}],
    cam: {z: [1.0, 1.06], p: [[0.5, 0.5], [0.5, 0.5]]},
    fx: {shake: [{at: v(22.6), amp: 12, dur: 0.4}, {at: v(24.0), amp: 22, dur: 0.6}],
      dust: [{at: v(22.6), x: 0.3, y: 0.82, n: 14}, {at: v(24.0), x: 0.72, y: 0.82, n: 18}]}},
  // 7 UNDER THE ARCH 25.0-29.6: herd passes -> only the bull, looking up (suspense push)
  {from: v(25.0), to: v(29.55) + X, base: A + 'U1.jpg', fadeIn: X, fadeOut: 0.25,
    steps: [{at: v(28.0), src: A + 'U2.png', blend: 0.35}],
    cam: {z: [1.0, 1.16], p: [[0.5, 0.65], [0.5, 0.62]]},
    fx: {heartbeat: [v(28.6)]}},
  // 8 TEST SECTION 29.6-41.4: realize -> run -> leap -> impact -> sink (same as PoseTest)
  {from: v(29.55), to: RUN_FROM, base: A + 'P1.jpg', w: 941, h: 1672, fadeIn: 0.25,
    steps: [{at: s(1.32), src: A + 'P2.png'}, {at: s(2.1), src: A + 'P3.png'}],
    cam: {z: [1.12, 1.24], p: [[0.5, 0.27], [0.5, 0.24]]},
    fx: {heartbeat: [s(1.32)], punch: [{at: s(2.1), amt: 0.025}]}},
  {from: RUN_FROM, to: s(3.72), base: A + 'R1.jpg', steps: runSteps,
    cam: {z: [1.02, 1.07], p: [[0.54, 0.52], [0.46, 0.52]], bob: {from: RUN_FROM, to: RUN_TO, amp: 9, period: STEP * 2}},
    fx: {speed: [{from: RUN_FROM, to: RUN_TO, dir: 1}],
      dust: Array.from({length: 4}, (_, i) => ({at: RUN_FROM + i * STEP * 2, x: 0.5, y: 0.86, n: 10}))}},
  {from: s(3.72), to: v(41.5) + X, base: A + 'J1.jpg', fadeOut: X,
    steps: [{at: IMPACT, src: A + 'J2.jpg', whole: true, blend: 0.001}, {at: SINK1, src: A + 'S1.jpg', whole: true, blend: 0.12},
      {at: SINK2, src: A + 'S2.jpg', whole: true, blend: 0.12}],
    cam: {z: [1.0, 1.14], p: [[0.5, 0.5], [0.5, 0.56]]},
    fx: {flash: [IMPACT],
      shake: [{at: IMPACT, amp: 34, dur: 0.7}, {at: GRIP, amp: 9, dur: 0.4}, {at: SINK1, amp: 18, dur: 0.45}, {at: SINK2, amp: 20, dur: 0.5}, {at: HOLD, amp: 12, dur: 0.5}],
      punch: [{at: IMPACT, amt: 0.09}, {at: SINK1, amt: 0.025}, {at: SINK2, amt: 0.03}, {at: HOLD, amt: 0.04}],
      impact: [{at: IMPACT, x: 0.5, y: 0.42}], dust: [{at: IMPACT, x: 0.5, y: 0.66, n: 34}],
      rumble: [{from: s(6.4), to: s(10.4), amp: 7}], pebbles: [{from: s(6.6), to: s(10.3), x: 0.5, y: 0.74, w: 0.7}],
      glow: [{from: IMPACT + 0.3, to: v(41.9), x: 0.5, y: 0.74, r: 520, burst: HOLD}]}},
  // 9 KEDARNATH SHILA 41.5-44.5: the hump dissolves into the rock in the lamp-lit sanctum
  {from: v(41.5), to: v(44.5) + X, base: A + 'KD1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.15, 1.03], p: [[0.5, 0.55], [0.5, 0.52]]},
    fx: {glow: [{from: v(41.5), to: v(45.0), x: 0.5, y: 0.6, r: 420}]}},
  // 10 MAP 44.5-54.1: the four other places light up one by one (pins + names in code)
  {from: v(44.5), to: v(54.1) + X, base: A + 'MAP1_5t.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.0], p: [[0.5, 0.5], [0.5, 0.5]]}}, // still: pins are placed on the picture
  // 11 NAMASTE 54.1-57.0: Pandavas before the temple: hands down -> rising -> meeting -> namaste
  {from: v(54.1), to: v(57.0) + X, base: A + 'N1.jpg', fadeIn: X, fadeOut: X,
    // N2 locked to N1 (overlay); N3 / N4 drifted in colour (no shift) -> quick crossfades between whole frames
    steps: [{at: v(54.9), src: A + 'N2.png', blend: 0.12}, {at: v(55.6), src: A + 'N3.jpg', whole: true, blend: 0.15},
      {at: v(56.2), src: A + 'N4.jpg', whole: true, blend: 0.18}],
    cam: {z: [1.0, 1.02], p: [[0.42, 0.6], [0.42, 0.6]]}}, // wide: keep all five Pandavas in frame
  // 12 BLESSING 57.0-61.5: Mahadev raises his palm in blessing, golden light
  {from: v(57.0), to: v(61.5) + X, base: A + 'SV1.jpg', w: 941, h: 1672, fadeIn: X, fadeOut: X,
    steps: [{at: v(58.3), src: A + 'SV2.png', blend: 0.25}],
    cam: {z: [1.12, 1.0], p: [[0.5, 0.35], [0.5, 0.4]]},
    fx: {glow: [{from: v(58.2), to: v(62.0), x: 0.5, y: 0.35, r: 520, burst: v(58.3)}]}},
  // 13 END 61.5-end: five lamps at dawn, end card
  {from: v(61.5), to: REEL_SECONDS, base: A + 'END1.jpg', fadeIn: X, fadeOut: 0.8,
    cam: {z: [1.0, 1.1], p: [[0.5, 0.6], [0.5, 0.55]]},
    fx: {glow: [{from: v(61.5), to: REEL_SECONDS, x: 0.5, y: 0.79, r: 340}]}}, // the five diyas
];

// Devanagari captions: script text, start = first word time of each chunk
const C = (t: number, text: string): Cue => [v(t), text];
const cues: Cue[] = [
  // 24 Nov: the reel now uses the user's OWN recording -> captions follow what he actually says (times stay in the old
  // voice's clock and go through voice_map.json like everything else)
  C(0.0, 'केदारनाथ में जिस शिला की'), C(1.1, 'पूजा होती है,'), C(2.0, 'कहते हैं वो शिव जी की पीठ है,'), C(3.7, 'तो बाकी का शरीर कहाँ गया?'),
  C(5.7, 'महाभारत के बाद,'), C(6.7, 'पांडवों के मन पे'), C(7.8, 'अपने ही भाइयों और गुरुओं की'), C(9.3, 'मौत का बोझ था।'),
  C(10.7, 'इस पाप से मुक्ति का,'), C(12.1, 'बस एक ही रास्ता था,'), C(13.3, 'महादेव!'),
  C(14.6, 'पर शिव जी उनसे'), C(15.5, 'मिलने को राज़ी नहीं हुए,'), C(17.0, 'वो तो हिमालय चले गए,'), C(18.2, 'और बैल बनके'), C(18.9, 'पशुओं के झुंड में छुप गए।'),
  C(20.2, 'पांडव भी उनके पीछे-पीछे'), C(21.4, 'वहीं निकल गए,'), C(22.1, 'तब भीम ने अपने पैर'), C(23.4, 'दो पहाड़ों पर फैला दिए।'),
  C(25.1, 'कहते हैं, सारे पशु'), C(26.4, 'उनके पैरों के नीचे से निकल गए,'), C(28.0, 'बस एक बैल वहीं रुक गया।'),
  C(29.6, 'भीम समझ गए'), C(30.8, 'कि ये महादेव हैं,'), C(32.1, 'वो दौड़कर उस बैल पर'), C(33.3, 'कूद पड़े,'), C(34.3, 'और उसकी पीठ'), C(34.9, 'पकड़ ली।'),
  C(36.1, 'बैल भाग नहीं पाया,'), C(37.4, 'तो वो धरती में समाने लगा,'), C(39.4, 'पर भीम ने तब भी'), C(40.1, 'पीठ नहीं छोड़ी।'),
  C(41.6, 'इसलिए वही पीठ'), C(42.5, 'आज केदारनाथ में पूजी जाती है।'), C(44.6, 'और बाकी शरीर,'), C(45.3, 'हिमालय में चार अलग-अलग जगहों से प्रकट हुआ।'),
  C(47.6, ''), // map section: the pins show each place + body part, so no bottom caption

  C(54.2, 'पांडवों ने पाँचों जगह'), C(55.5, 'मंदिर बनवाए,'), C(57.1, 'और महादेव ने उनको'), C(58.2, 'आखिरकार माफ़ कर दिया।'),
  C(61.7, 'इन्हीं को आज'), C(62.9, 'पंच केदार कहते हैं।'),
];
const KEYS = ['महादेव', 'भीम', 'पीठ', 'बैल', 'केदारनाथ', 'तुंगनाथ', 'रुद्रनाथ', 'मध्यमहेश्वर', 'कल्पेश्वर', 'पंच', 'केदार', 'शिव'];

// Map pins: 24 Nov (user) - the pins must sit ON the temples painted in the map, not on GPS positions (the 23 Nov
// GPS mapping put three pins on empty hills). MAP1 had 4 painted temples for 5 places, so scripts/map_add_temple.py
// paints a 5th (copy of the right-hand temple) on the lower-right ridge -> MAP1_5t.jpg. Each pin = that temple's
// pixel position in the 1024x1536 picture, shown 'cover' in 1080x1920 at zoom 1.0 (camera still):
// screen x = (x*1280-100)/1080, y unchanged. Rough real directions kept: Kedarnath north, Kalpeshwar east,
// Rudranath south-east of Tungnath.
const tp = (px: number, py: number) => ({x: (px / 1024 * 1280 - 100) / 1080, y: py / 1536});
const PINS = [
  {at: v(44.6), ...tp(662, 262), name: 'केदारनाथ', part: 'पीठ'},                              // top, under the snow
  {at: v(47.7), ...tp(563, 925), name: 'तुंगनाथ', part: 'भुजाएँ', side: 'left' as const},      // big temple, centre
  {at: v(49.2), ...tp(872, 1172), name: 'रुद्रनाथ', part: 'मुख', side: 'left' as const},       // added temple, lower right
  {at: v(50.6), ...tp(152, 535), name: 'मध्यमहेश्वर', part: 'नाभि', side: 'right' as const},   // left temple
  {at: v(52.1), ...tp(897, 628), name: 'कल्पेश्वर', part: 'जटाएँ', side: 'left' as const},     // right temple
];

const audio = [
  {src: A + 'voice_full.wav', at: LEAD, volume: 1},
  // "Stay the Course" Kevin MacLeod (incompetech.com), CC BY 4.0 - the user's pick (24 Nov, option 07). Bed at -24 LUFS,
  // already ducked under the voice (sidechain), fades in 1 s / out over the end card. Credit needed in the description.
  // (The original score/score.wav from scripts/score_panchkedar.py was rejected by the user.)
  {src: A + 'music_stay.wav', at: 0, volume: 1},
  {src: A + 'sfx/hit.wav', at: IMPACT, volume: 0.7},
  {src: A + 'sfx/rumble.wav', at: s(6.3), volume: 0.8},
];

export const FullReel: React.FC = () => (
  <AbsoluteFill>
    <DevaFont src={A + 'NotoSansDevanagari-Black.ttf'} />
    <PoseSteps beats={beats} audio={audio} />
    <MapPins pins={PINS} from={v(44.5)} to={v(54.3)} />
    <TitleCard text="केदारनाथ में शिव जी का कौन-सा हिस्सा है?" from={0.15} to={v(5.4)} />
    <Captions cues={cues} end={v(65.3)} keys={KEYS} />
    <TitleCard text="एक बैल, पाँच पहाड़, और पांडवों की मुक्ति।" from={v(65.4)} to={REEL_SECONDS} y={0.42} size={70} />
  </AbsoluteFill>
);
