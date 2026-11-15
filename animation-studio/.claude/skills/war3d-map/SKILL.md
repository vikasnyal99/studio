---
name: war3d-map
description: 3D war map on REAL terrain in animation-studio (src/war3d/, three.js in Remotion) — elevation data becomes a table-top model of the actual hills and valleys, armies of small infantry / cavalry / elephant figures march over it, clash with dust and break, attack arrows lie on the ground, place pins, flying camera. Use for "3D map", "3D war map", "asli terrain", "battle ko 3D mein dikhao", "fort / ghaati / pahaad ka flyover", battles where the ground decided the fight (passes, hills, rivers), and as the 3D upgrade of a 2D war.mjs shot.
---

# 3D war map (real terrain)

Work in `/home/vikas/Desktop/studio/animation-studio`. The 2D war map (`scripts/war.mjs`) stays the quick option for flat plains; use 3D when terrain matters or the shot needs a camera move.

## Steps

1. **Sources first** (history rule in `docs/PRODUCTION.md`): where each army stood, the route, the date, with the source for each. Positions are a reading of sources, never exact: the corner note "Sanketik chitran" stays on.
2. **Terrain** (free, no key; tiles are cached in `~/.cache/terrain-tiles`):
   `~/tools/mocap-venv/bin/python scripts/terrain.py <name> --center <lat>,<lon> --km <width> [--place "Town, District, State" ...] [--rivers] [--style parchment|earth|night]`
   → `public/terrain/<name>_h.png`, `_c.jpg`, `.json`. The map is 16:9; x runs west→east and y north→south in % (same as the 2D map).
   Place look-ups print x/y: READ what was found. A famous name can resolve to the wrong town (e.g. "Haldighati" returned a Jaipur locality on 11 Nov 2026). Anything not confirmed is labelled "(approx.)" or left out.
3. **Spec**: copy `jobs/_samples/war3d_haldighati.json` to `jobs/<video>/<shot>.json`. Types are at the top of `src/war3d/War3D.tsx`: `cam` [t, x, y, distance, bearing°, tilt°], `units` (kind inf / cav / elephant, `n` columns×rows, `path` [t,x,y], `fight`, `rout`), `arrows`, `labels` (place / note / area), `clash`, `caps`, `title`, `relief`.
4. **Stills**: `node scripts/war3d.mjs <spec.json> --still` → `out/war3d/<name>_stills.jpg`. Check: units stand where the story says, labels readable, nothing hidden behind a ridge.
5. **Render**: `node scripts/war3d.mjs <spec.json> [--deliver <video>]` (silent MP4, 1080p). Run in the background and wait; one shot at a time.

## Rules

- Camera: slow push-ins and gentle orbits (bearing change under ~40° per 5 s). No swoops, no zoom-out-then-fade (user feedback).
- Keep 4–6 units; more clutters the plates. Short labels ("Mewar · paidal").
- `relief` 2.4–3.4 for hill country, up to 5 for gentle plains; say in the caption or description that height is exaggerated if it matters.
- Credit in the video description: "Terrain: AWS Terrain Tiles (Mapzen, SRTM)"; add "© OpenStreetMap contributors" when places or rivers were used.
- 3D renders only with software GL here (`--gl swangle`, already the default in `war3d.mjs`); `angle` fails headless on this laptop.

## Limits

Figures are symbolic tokens, not real scale. No forts, walls, tents or trees yet. Rivers come from OpenStreetMap and its servers are often busy: re-run later, or draw the river as a label note.

## Status

User approved this look on 12 Nov 2026 ("I liked war3d-map"). Use it for battles where terrain matters; troop positions and pins still need sources per video.

## Render time (keep track)

`scripts/comp.mjs` and `scripts/war3d.mjs` append every run to `out/render_times.jsonl` and print `time ...` with minutes per 20 s of video. `node scripts/timelog.mjs` shows the table and averages. Always tell the user the measured time with the result. Measured 12 Nov on this laptop, per 20 s of video: ordinary 2D compositions about 0.4 to 1 min; 3D war map about 7 to 8 min (software GL, from one earlier run, not yet in the log).
