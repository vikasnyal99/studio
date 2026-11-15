---
name: flat-silhouette
description: Flat silhouette animation in animation-studio (src/flat/, Remotion, drawn in code, no ChatGPT art) — plain dark shapes for villages, temples, forts and towers, faceless peg people with a turban colour, a teal-to-amber sky with a glowing sun and slowly turning rays, drifting dust, film grain, slow dissolves between scenes, lower-third labels and number counters. Use for "flat animation", "silhouette style", "smooth animation", "DLF test jaisa", "three bros jaisa", "shapes wali animation", history / what-if / business / land stories and voice-only [VO] parts that have no real picture, and for Shorts or reels in the same look.
---

# Flat silhouette animation

Work in `/home/vikas/Desktop/studio/animation-studio`. The look the user approved on 13 Nov 2026 from the test `FlatTest-DLF`
(`src/flat/DlfHookTest.tsx`, render `out/flat_test_dlf_hook.mp4`). Reference the user showed: youtube.com/watch?v=omZyHXuOF4E.

Everything is a vector shape drawn in code and moved on easing curves. Nothing is a painted still, so nothing is warped:
this is why it looks smooth, and why it fits the minimal-character-animation rule.

## When to use it, when not

- Use: history, "what if", business, land, village and city stories; scenes with crowds, armies, buildings; number reveals;
  any voice-only part with no real photo. It mixes well with real photos and documents shown in between (see "Mixing").
- Do not use: emotional close-ups or dialogue (peg people have no faces: use `doc-animation` or the Urmila mix), fights
  (`closeup-shots`), battles where positions matter (`war3d-map` or the 2D war map).

## Steps

1. **Beats first.** From the narration (the brief's `.wav` and word times, or the script), list each scene: what is on screen,
   what moves, the label text, start and end second. One idea per scene, 4 to 8 s each.
2. **Scene file.** Copy `src/flat/DlfHookTest.tsx` to `src/jobs/<video>/<Shot>.tsx` (or `src/flat/<Name>.tsx` for a test).
   Build from the kit in `src/flat/kit.tsx`:
   `Sky` (evening/night cross-fade), `Sun` (glow + turning rays), `Stars`, `Dust`, `Grain`, `Vignette`,
   `Peg` (person: `body`, `turban`, `shawl`, `walk` 0..1, `h` for sitting), `Label` (lower third), `Fonts`, `ramp()` (eased 0..1).
   Scene props in the test to reuse or move into the kit when used twice: `Tower`, `Hut`, `Tree`, `Charpai`, `Hookah`.
   New props (temple, fort, horse rider, tractor, crane) are simple SVG paths in one dark colour: add them to the kit.
3. **Register** in `src/Root.tsx` (tests) or `src/jobs/index.tsx` as `Job-<shot>`: 30 fps, 1920x1080, or 1080x1920 for Shorts.
4. **Stills:** `node scripts/comp.mjs <CompId> --sheet 2,5,8,12 --scale 0.5` and look at the sheet before any full render.
5. **Render:** `node scripts/comp.mjs <CompId> --out out/<name>.mp4`, or `npm run deliver -- Job-<shot> <video> <shot>` for a
   video-studio video. Tell the user the measured time (`node scripts/timelog.mjs`).

## Look rules (what makes it this style)

- Palette: sky teal `#24504d` to amber `#f3cf7e`; night navy `#0a1420` to ember `#a8683c`; shapes in dark browns and
  near-black; accents amber `#ffd98a` and orange `#f08a24`. One palette for the whole film.
- Shapes have no outlines and no inner detail. People: tapered body, round head, turban colour, no face, no arms or legs.
- Fonts: titles `DMSerif` (never name a font family `Serif`: the browser reads it as the generic serif and the house font is
  lost), small lines `Inter` 600 in capitals. Titles and labels in Roman Hinglish.
- Layer order: sky, sun and rays, stars, far ridge, big buildings, huts and trees, ground, foreground group, dust, then
  darkening, vignette, labels, grain, fade.
- Foreground people and props sit in one group scaled about 1.75 so they read on a phone.

## Motion rules

- Every move uses `ramp()` (ease in and out). No linear slides except the slow camera push (scale 1 to about 1.07 over a scene).
- Scene changes are slow dissolves of 2.5 to 4 s: cross-fade the sky, fade people out, let the next thing grow in. No hard
  cuts, no zoom-out or swipe transitions.
- Something small always moves: dust, rays, smoke, a tree sway of about 1 degree, window lights, flags.
- People: slide with a small bob while walking, lower `h` to sit, breathe. Nothing else (no gestures, no limbs).
- Things rise or light up with a stagger (towers 80 frames each, starts 9 frames apart; windows by random threshold).
- Labels: orange rule grows, text fades up 14 px, holds, fades out before the next label.

## Mixing with real pictures

Photos, paintings and documents (free licence or user-supplied, credited) sit in the centre over a blurred, darkened copy of
themselves with a slow push-in and a label, then dissolve back into a shape scene. Use `doc-animation` (`src/doc/Doc.tsx`)
for those shots and keep this palette for the labels. Real people are shown as real photos, never as a peg figure with a
recognisable face.

## Facts

On-screen numbers, names, dates and quotes need a source from the video's `brief.md`. A scene that re-creates an event is
illustration: when the event rests on one side's account, the narration or a label must say so.

## Render time

Measured 13 Nov 2026: 2 min 57 s for 18 s at 1080p (about 3.3 min per 20 s). The grain layer and blurred shapes are the
slow parts; a 60 s Short takes roughly 10 min. Run renders over a minute in the background.

## Limits

No faces, so no acting. No lip sync. Animals and vehicles are not in the kit yet. Not tested in 9:16 yet: check the first
vertical scene on stills (the sun and label positions assume 16:9).
