import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Beat, PoseSteps} from '../../posesteps/PoseSteps';
import {Captions, Cue, DevaFont, MapPins, TitleCard} from '../../posesteps/Captions';

// SHAKTI PEETH — 9:16 reel, same pose-step look as Panch Kedar (25 Nov 2026).
// Voice: the user's own recording (sati.m4a), repeats cut + cleaned (approved 25 Nov) -> public .../voice_full.wav.
// All times are voice times (word bursts on the final WAV); v(t) = composition time.
// Art: ChatGPT, prompts/scenes/shakti-peeth.md, log jobs/2026-11-25-shakti-peeth/images.md.

const A = 'doc/2026-11-25-shakti-peeth/';
const LEAD = 0.4;
const v = (t: number) => LEAD + t;
const LAST_WORD = 78.95;
export const REEL_SECONDS = v(LAST_WORD) + 2.6; // end card holds after the last word
const X = 0.45; // calm dissolves (user's transition rule)
const PW = {w: 941, h: 1672}; // the two Jwalamukhi frames came out 941x1672

const ANGER = v(39.4), VIR = v(41.5), STOMP1 = v(42.45), STOMP2 = v(44.1), THROW = v(54.55);

const beats: Beat[] = [
  // 1 HOOK: Jwalamukhi temple at night -> the flames in the bare rock (no idol)
  {from: 0, to: v(6.4) + X, base: A + 'JW1.jpg', ...PW, fadeIn: 0.4, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.42], [0.5, 0.4]]}},
  {from: v(6.4), to: v(12.3) + X, base: A + 'JW2.jpg', ...PW, fadeIn: X, fadeOut: X,
    cam: {z: [1.02, 1.06], p: [[0.5, 0.36], [0.5, 0.34]]},
    fx: {glow: [{from: v(6.4), to: v(12.8), x: 0.5, y: 0.32, r: 360}]}},
  // 2 Sati married Shiva (Kailash) -> Daksha did not like him
  // v2 (25 Nov, user): "not much animation, only zoom in/out" -> camera nearly still (max 1.04 push); motion comes from
  // pose / expression steps (ChatGPT edits on the same picture), blinks (scripts/blink-patch.py, once per 3-4 s) and
  // action beats (shake + dust + soft synthesized sound). Whole-frame steps = edits that redrew the picture (quick crossfade).
  {from: v(12.3), to: v(17.6) + X, base: A + 'K1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'K1_blink.png', at: [v(13.5)]}], // Shiva blinks (Sati's eyes are already closed)
    steps: [{at: v(15.3), src: A + 'K1_b.png', blend: 0.5}], // they turn to look at each other, smiling
    cam: {z: [1.0, 1.03], p: [[0.5, 0.42], [0.5, 0.42]]}},
  {from: v(17.6), to: v(20.6) + X, base: A + 'D1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'D1_blink.png', at: [v(18.2)]}],
    steps: [{at: v(19.0), src: A + 'D1_b.png', whole: true, blend: 0.25}], // dismissive wave + sneer
    cam: {z: [1.03, 1.0], p: [[0.5, 0.38], [0.5, 0.38]]}},
  // 3 the yagya, everyone invited except Shiva (the empty seat)
  {from: v(20.6), to: v(26.5) + X, base: A + 'Y1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.55, 0.5], [0.6, 0.58]]},
    fx: {glow: [{from: v(20.6), to: v(26.9), x: 0.8, y: 0.28, r: 260}]}}, // the fire breathing
  // 4 Sati arrives uninvited (hopeful -> worried) -> Daksha laughs at Shiva (mouth open / smirk alternating)
  {from: v(26.5), to: v(28.85) + X, base: A + 'SA1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'SA1_blink.png', at: [v(26.95)]}],
    steps: [{at: v(27.75), src: A + 'SA1_b.png', whole: true, blend: 0.3}],
    cam: {z: [1.02, 1.04], p: [[0.45, 0.4], [0.45, 0.4]]}},
  {from: v(28.85), to: v(31.8) + X, base: A + 'DI1.jpg', fadeIn: X, fadeOut: X,
    steps: [
      {at: v(29.55), src: A + 'DI1_b.png', whole: true, blend: 0.1}, {at: v(29.9), src: A + 'DI1.jpg', whole: true, blend: 0.1},
      {at: v(30.25), src: A + 'DI1_b.png', whole: true, blend: 0.1}, {at: v(30.6), src: A + 'DI1.jpg', whole: true, blend: 0.1},
      {at: v(31.2), src: A + 'DI1_b.png', whole: true, blend: 0.2}],
    cam: {z: [1.0, 1.0], p: [[0.5, 0.33], [0.5, 0.33]]}, // no zoom here (user, 25 Nov)
  },
  // 5 Sati could not bear it (blink, then a tear rolls) -> the fire rises as a column of light (no body shown)
  {from: v(31.8), to: v(33.6) + X, base: A + 'SA2.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'SA2_blink.png', at: [v(32.2)], dur: 0.22}],
    steps: [{at: v(32.75), src: A + 'SA2_b.png', whole: true, blend: 0.35}],
    cam: {z: [1.02, 1.04], p: [[0.5, 0.33], [0.5, 0.33]]}},
  {from: v(33.6), to: v(37.3) + X, base: A + 'FI1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.04, 1.0], p: [[0.5, 0.4], [0.5, 0.42]]},
    fx: {flash: [v(34.3)], shake: [{at: v(34.3), amp: 8, dur: 0.6}], rumble: [{from: v(34.3), to: v(36.6), amp: 2.5}],
      glow: [{from: v(33.8), to: v(37.8), x: 0.5, y: 0.35, r: 520, burst: v(34.3)}]}},
  // 6 Shiva learns of it -> his anger wakes (eyes open, third eye, storm) with thunder
  {from: v(37.3), to: v(41.5) + X, base: A + 'SH1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: ANGER, src: A + 'SH2.png', whole: true, blend: 0.18}],
    cam: {z: [1.0, 1.04], p: [[0.5, 0.3], [0.5, 0.28]]},
    fx: {flash: [ANGER], shake: [{at: ANGER, amp: 16, dur: 0.7}], rumble: [{from: ANGER, to: v(41.4), amp: 3}],
      glow: [{from: ANGER, to: v(41.9), x: 0.5, y: 0.2, r: 220, burst: ANGER}]}},
  // 7 Virbhadra: raises his foot -> STOMP (ground cracks, everything shakes) -> again
  {from: VIR, to: v(46.0) + X, base: A + 'V1.jpg', fadeIn: X, fadeOut: X,
    steps: [
      {at: v(41.95), src: A + 'V1_a.png', whole: true, blend: 0.15}, {at: STOMP1, src: A + 'V1_b.png', whole: true, blend: 0.04},
      {at: v(43.7), src: A + 'V1_a.png', whole: true, blend: 0.12}, {at: STOMP2, src: A + 'V1_b.png', whole: true, blend: 0.04}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.45], [0.5, 0.45]]},
    fx: {flash: [STOMP1], shake: [{at: STOMP1, amp: 34, dur: 0.8}, {at: STOMP2, amp: 24, dur: 0.7}],
      punch: [{at: STOMP1, amt: 0.07}, {at: STOMP2, amt: 0.05}],
      dust: [{at: STOMP1, x: 0.55, y: 0.8, n: 40}, {at: STOMP2, x: 0.55, y: 0.8, n: 30}],
      pebbles: [{from: STOMP1, to: STOMP1 + 1.2, x: 0.5, y: 0.85, w: 0.7}],
      rumble: [{from: STOMP1, to: v(45.6), amp: 5}]}},
  // 8 Shiva carries Sati through the cosmos in grief (head bows on "dukh mein")
  {from: v(46.0), to: v(51.5) + X, base: A + 'C1.jpg', fadeIn: X, fadeOut: X,
    steps: [{at: v(48.4), src: A + 'C2.png', blend: 0.5}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.36], [0.5, 0.34]]}},
  // 9 Vishnu: blink -> throws the Sudarshan chakra (whoosh)
  {from: v(51.5), to: v(56.5) + X, base: A + 'VI1.jpg', fadeIn: X, fadeOut: X,
    blinks: [{src: A + 'VI1_blink.png', at: [v(52.3)]}],
    steps: [{at: THROW, src: A + 'VI1_b.png', whole: true, blend: 0.12}],
    cam: {z: [1.0, 1.03], p: [[0.5, 0.3], [0.5, 0.28]]},
    fx: {flash: [THROW], punch: [{at: THROW, amt: 0.03}],
      glow: [{from: v(53.6), to: v(57.0), x: 0.32, y: 0.08, r: 300, burst: THROW}]}},
  // 10 the pieces fall like golden stars -> Shakti Peeths
  {from: v(56.5), to: v(62.5) + X, base: A + 'CH1.jpg', fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.35], [0.5, 0.45]]},
    fx: {glow: [{from: v(56.5), to: v(63.0), x: 0.5, y: 0.16, r: 360}]}},
  // 11 MAP: the five places light up one by one (pins in code, ON the painted temples; camera still)
  {from: v(62.5), to: v(74.0) + X, base: A + 'MAP1_fit.jpg', w: 1080, h: 1920, fadeIn: X, fadeOut: X,
    cam: {z: [1.0, 1.0], p: [[0.5, 0.5], [0.5, 0.5]]}},
  // 12 END: 51 lights across the land, the Goddess watching; end card
  {from: v(74.0), to: REEL_SECONDS, base: A + 'END1.jpg', fadeIn: X, fadeOut: 0.8,
    cam: {z: [1.0, 1.04], p: [[0.5, 0.46], [0.5, 0.44]]},
    fx: {glow: [{from: v(74.0), to: REEL_SECONDS, x: 0.5, y: 0.25, r: 420}]}},
];

// Devanagari captions = the user's spoken words; start = the burst start on the final WAV
const C = (t: number, text: string): Cue => [v(t), text];
const cues: Cue[] = [
  C(0.40, 'हिमाचल के ज्वालामुखी मंदिर में'), C(1.9, 'कोई मूर्ति नहीं है।'),
  C(3.69, 'वहाँ ज़मीन से निकलती ज्वाला'), C(5.0, 'की पूजा होती है,'),
  C(6.72, 'और कहते हैं'), C(7.56, 'वहाँ माता सती की जीभ गिरी थी।'),
  C(10.14, 'तो उनका बाकी शरीर कहाँ गया?'),
  C(12.66, 'सती, राजा दक्ष की बेटी थी,'), C(15.26, 'और उन्होंने शिव जी से विवाह किया था।'),
  C(17.90, 'पर दक्ष को शिव जी'), C(18.9, 'बिल्कुल पसंद नहीं थे।'),
  C(20.87, 'एक दिन दक्ष ने'), C(21.9, 'बहुत बड़ा यज्ञ रखा।'),
  C(23.43, 'सारे देवताओं को बुलाया,'), C(24.77, 'बस शिव जी को नहीं।'),
  C(26.80, 'सती बिना बुलाए वहाँ चली गईं।'),
  C(29.00, 'और सबके सामने'), C(29.9, 'दक्ष ने शिव जी का अपमान किया।'),
  C(32.05, 'सती ये सब सह नहीं पाईं।'),
  C(33.77, 'उन्होंने उसी यज्ञ की अग्नि में'), C(35.3, 'अपने प्राण त्याग दिए।'),
  C(37.67, 'जब शिव जी को ये सब पता चला,'), C(39.46, 'तो उनका क्रोध जाग उठा।'),
  C(41.56, 'उन्होंने वीरभद्र को भेजा,'), C(43.53, 'और दक्ष का यज्ञ नष्ट हो गया।'),
  C(46.26, 'फिर शिव जी ने सती का शरीर उठाया,'), C(48.45, 'और दुख में पूरे ब्रह्मांड में'), C(49.7, 'भटकने लगे।'),
  C(51.80, 'उन्हें इस दुख से निकालने के लिए,'), C(53.73, 'विष्णु जी ने'), C(54.6, 'अपना सुदर्शन चक्र चलाया।'),
  C(56.83, 'सती का शरीर टुकड़ों में बँट गया,'), C(58.93, 'और जहाँ-जहाँ वो टुकड़े गिरे,'), C(60.55, 'वहाँ शक्ति पीठ बन गए।'),
  C(62.85, ''), // map: the pins show each place + part, so no bottom caption
  C(74.25, 'कहते हैं ऐसे 51 शक्ति पीठ हैं,'), C(76.64, 'और हर एक की रक्षा'), C(77.85, 'एक भैरव करते हैं।'),
];
const KEYS = ['सती', 'शिव', 'दक्ष', 'यज्ञ', 'ज्वालामुखी', 'ज्वाला', 'जीभ', 'वीरभद्र', 'सुदर्शन', 'शक्ति', 'पीठ', 'भैरव', 'क्रोध', 'प्राण', '51'];

// Map pins ON the five temples painted in MAP1 (1024x1536), shown full-width in MAP1_fit (1080x1620 at y offset 150):
// screen x = px/1024, y = (150 + py*1620/1536)/1920.
const tp = (px: number, py: number) => ({x: px / 1024, y: (150 + (py * 1620) / 1536) / 1920});
const PINS = [
  {at: v(62.85), ...tp(300, 325), name: 'ज्वालामुखी', part: 'जीभ', side: 'above' as const},      // Himachal, upper of the pair
  {at: v(65.26), ...tp(378, 368), name: 'नैना देवी', part: 'आँखें', side: 'right' as const},     // Himachal, lower of the pair
  {at: v(67.24), ...tp(765, 748), name: 'कालीघाट', part: 'पैर की उंगलियाँ', side: 'left' as const}, // Ganga delta
  {at: v(69.25), ...tp(945, 505), name: 'कामाख्या', part: 'योनि', side: 'left' as const},        // north-east, Brahmaputra
  {at: v(70.9), ...tp(60, 600), name: 'हिंगलाज', part: 'सिर का हिस्सा', side: 'right' as const},  // far west, Balochistan
];

const audio = [
  {src: A + 'voice_full.wav', at: LEAD, volume: 1},
  // "Stay the Course" Kevin MacLeod (incompetech.com), CC BY 4.0 - same track the user chose for Panch Kedar.
  // Bed at -24 LUFS, already ducked under the voice (make_bed.sh), fades in 1 s / out over the end card.
  {src: A + 'music_stay.wav', at: 0, volume: 1},
  // soft action sounds (scripts/sfx_shaktipeeth.py, synthesized; no short thuds - user rule)
  {src: A + 'sfx/fire_roar.wav', at: v(33.95), volume: 0.35},
  {src: A + 'sfx/thunder.wav', at: ANGER - 0.05, volume: 0.45},
  {src: A + 'sfx/stomp.wav', at: STOMP1 - 0.02, volume: 0.5},
  {src: A + 'sfx/stomp.wav', at: STOMP2 - 0.02, volume: 0.35},
  {src: A + 'sfx/whoosh.wav', at: THROW - 0.3, volume: 0.4},
];

export const ShaktiReel: React.FC = () => (
  <AbsoluteFill>
    <DevaFont src={A + 'NotoSansDevanagari-Black.ttf'} />
    <PoseSteps beats={beats} audio={audio} />
    <MapPins pins={PINS} from={v(62.6)} to={v(74.1)} />
    <TitleCard text="सती के शरीर के 51 हिस्से कहाँ गिरे?" from={0.15} to={v(6.3)} />
    <Captions cues={cues} end={v(LAST_WORD)} keys={KEYS} />
    <TitleCard text="एक सती, 51 शक्ति पीठ।" from={v(LAST_WORD) + 0.1} to={REEL_SECONDS} y={0.42} size={78} />
  </AbsoluteFill>
);
