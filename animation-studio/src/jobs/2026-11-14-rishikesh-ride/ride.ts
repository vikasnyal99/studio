// Shared ride camera for the Rishikesh ride samples (14 Nov 2026): 15 s, 1080x1920, 30 fps.
// camAt(f) = pixels the NEAR (road) layer has travelled. Slower layers multiply it by their depth factor.
// The auto pulls away (0-1.7 s), cruises, then slows from 8.3 s and stands still at the ghat from 12 s.
import {Easing, interpolate} from 'remotion';

export const RIDE_FRAMES = 450;
export const RW = 1080, RH = 1920;
export const VMAX = 15;
const e = Easing.bezier(0.4, 0, 0.2, 1);
const rmp = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
/** 0..1 : how fast the auto is going at frame f */
export const speedAt = (f: number) => rmp(f, 0, 50) * rmp(f, 250, 360, 1, 0);
const CAM: number[] = (() => { const a = [0]; for (let f = 1; f <= RIDE_FRAMES + 2; f++) a.push(a[f - 1] + VMAX * speedAt(f)); return a; })();
export const camAt = (f: number) => { const i = Math.max(0, Math.min(RIDE_FRAMES, f)), i0 = Math.floor(i); return CAM[i0] + (CAM[Math.min(RIDE_FRAMES + 1, i0 + 1)] - CAM[i0]) * (i - i0); };
export const CAM_END = CAM[RIDE_FRAMES];
/** place names: [title, sub, from frame, to frame] */
export const PLACES: [string, string, number, number][] = [
  ['Tapovan', 'RISHIKESH', 18, 112],
  ['Ram Jhula', 'GANGA KE UPAR', 128, 222],
  ['Triveni Ghat', 'SHAAM KI GANGA AARTI', 300, 480],
];
