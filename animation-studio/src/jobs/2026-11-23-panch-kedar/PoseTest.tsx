import React from 'react';
import {Beat, PoseSteps} from '../../posesteps/PoseSteps';

// Pose-step TEST (23 Nov 2026): "Bheem samajh gaye ki yahi Mahadev hain, woh daudkar us bail par kood pade, aur uski peeth
// kaskar pakad li. Bail bhaag nahi paaya, toh woh dharti mein samaane laga... par Bheem ne peeth nahi chhodi."
// Voice: locked "vikas" AI voice, 29.6-42.2 s of 8_panchkedar_vikas_FINAL.wav (public .../voice_test.wav), starts at LEAD.
// Times below = LEAD + word time in that slice (whisper word times, 23 Nov).

const A = 'doc/2026-11-23-panch-kedar/';
const LEAD = 0.3;
const w = (s: number) => LEAD + s; // word time in the voice slice -> composition time
export const POSETEST_SECONDS = w(12.6);

const RUN_FROM = w(2.62), RUN_TO = w(3.72), STEP = 0.133; // run: two poses swapped every 4 frames
const runSteps = Array.from({length: Math.ceil((RUN_TO - RUN_FROM) / STEP)}, (_, i) => ({
  at: RUN_FROM + i * STEP, src: A + (i % 2 ? 'R2.png' : 'R1.jpg'), whole: true, blend: 0.001,
}));
const IMPACT = w(4.02), GRIP = w(5.3), SINK1 = w(8.1), SINK2 = w(9.1), HOLD = w(10.96);

const beats: Beat[] = [
  { // Set P: Bheem realizes -> determined (expression steps on a still background)
    from: 0, to: RUN_FROM, base: A + 'P1.jpg', w: 941, h: 1672, fadeIn: 0.35,
    steps: [{at: w(1.32), src: A + 'P2.png'}, {at: w(2.1), src: A + 'P3.png'}],
    cam: {z: [1.12, 1.24], p: [[0.5, 0.27], [0.5, 0.24]]},
    fx: {heartbeat: [w(1.32)], punch: [{at: w(2.1), amt: 0.025}]},
  },
  { // Set R: Bheem runs (2 poses alternating, speed lines, camera bob, dust kicked up on each step)
    from: RUN_FROM, to: w(3.72), base: A + 'R1.jpg', steps: runSteps,
    cam: {z: [1.02, 1.07], p: [[0.54, 0.52], [0.46, 0.52]], bob: {from: RUN_FROM, to: RUN_TO, amp: 9, period: STEP * 2}},
    fx: {speed: [{from: RUN_FROM, to: RUN_TO, dir: 1}],
      dust: Array.from({length: 4}, (_, i) => ({at: RUN_FROM + i * STEP * 2, x: 0.5, y: 0.86, n: 10}))},
  },
  { // Set J + S: the leap, IMPACT, the grip, then the bull sinks (rumble) and Bheem does not let go
    from: w(3.72), to: POSETEST_SECONDS, base: A + 'J1.jpg', fadeOut: 0.6,
    // J2 is a full redraw (72 % changed): swapped behind the impact flash. S1 / S2 were redrawn too (ChatGPT shifted them
    // 12-19 px), so each comes in whole on an earth jolt (shake + thud) that hides the change.
    steps: [{at: IMPACT, src: A + 'J2.jpg', whole: true, blend: 0.001}, {at: SINK1, src: A + 'S1.jpg', whole: true, blend: 0.12},
      {at: SINK2, src: A + 'S2.jpg', whole: true, blend: 0.12}],
    cam: {z: [1.0, 1.14], p: [[0.5, 0.5], [0.5, 0.56]]},
    fx: {
      flash: [IMPACT],
      shake: [{at: IMPACT, amp: 34, dur: 0.7}, {at: GRIP, amp: 9, dur: 0.4}, {at: SINK1, amp: 18, dur: 0.45},
        {at: SINK2, amp: 20, dur: 0.5}, {at: HOLD, amp: 12, dur: 0.5}],
      punch: [{at: IMPACT, amt: 0.09}, {at: SINK1, amt: 0.025}, {at: SINK2, amt: 0.03}, {at: HOLD, amt: 0.04}],
      impact: [{at: IMPACT, x: 0.5, y: 0.42}],
      dust: [{at: IMPACT, x: 0.5, y: 0.66, n: 34}],
      rumble: [{from: w(6.4), to: w(10.4), amp: 7}],
      pebbles: [{from: w(6.6), to: w(10.3), x: 0.5, y: 0.74, w: 0.7}],
      glow: [{from: IMPACT + 0.3, to: POSETEST_SECONDS, x: 0.5, y: 0.74, r: 520, burst: HOLD}],
    },
  },
];

const audio = [
  {src: A + 'voice_test.wav', at: LEAD, volume: 1},
  {src: A + 'music_bed.wav', at: 0, volume: 0.55},
  {src: A + 'sfx/heartbeat.wav', at: w(1.32), volume: 0.8},
  ...Array.from({length: 4}, (_, i) => ({src: A + 'sfx/thud.wav', at: RUN_FROM + i * STEP * 2, volume: 0.35})),
  {src: A + 'sfx/thud.wav', at: IMPACT, volume: 1},
  {src: A + 'sfx/hit.wav', at: IMPACT, volume: 0.7},
  {src: A + 'sfx/thud.wav', at: GRIP, volume: 0.4},
  {src: A + 'sfx/rumble.wav', at: w(6.3), volume: 0.8},
  {src: A + 'sfx/thud.wav', at: SINK1, volume: 0.6},
  {src: A + 'sfx/thud.wav', at: SINK2, volume: 0.65},
  {src: A + 'sfx/thud.wav', at: HOLD, volume: 0.7},
];

export const PoseTest: React.FC = () => <PoseSteps beats={beats} audio={audio} />;
