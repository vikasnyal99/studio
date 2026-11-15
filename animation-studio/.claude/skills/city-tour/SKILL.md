---
name: city-tour
description: Animated virtual CITY TOUR reel (9:16) in animation-studio — a hand-drawn watercolour sketchbook map that draws the route, short painted auto-rickshaw rides seen from the side window, and on-foot painted scenes at each famous place with living light (flames, smoke, water glints, birds), place-name labels, full synthesized sound (ambience, footsteps, engine, horns, crowd, bells, aarti) and original santoor/tanpura music. Use for "city tour", "shehar ka tour", "virtual tour", "auto mein ghumao", "<city> ki famous jagah dikhao", Rishikesh / Dehradun / Mussoorie / Chandni Chowk / Amritsar style travel reels, ASMR place reels.
---

# City tour (ride, then get down and walk)

Work in `/home/vikas/Desktop/studio/animation-studio`. Approved by the user on 14 Nov 2026 from the Rishikesh reel
(`jobs/2026-11-14-rishikesh-ride/tour.json`, the worked example; output `out/tour/2026-11-14-rishikesh-ride/`).

The format: **map intro → stop 1 → (map hop → stop) … → map end.** Each move is shown the honest way it happens:
an auto only where an auto can go (roads), on foot for bridges, ghats, lanes, temples, a boat only if one really runs.
The user rejected "everything from the auto" (an auto cannot drive into an aarti). No narration: place labels + sound.

| Part | Look | Engine |
|---|---|---|
| Map intro / hops / end | hand-drawn watercolour sketchbook (paper, ink, washes, writing itself) | `scripts/tour_map.mjs` (canvas, 24 fps) |
| Ride | auto-rickshaw side window: wide painting slides past, roadside props rush by, swinging garland | `TourScene` kind `ride` (`src/tour/Tour.tsx`) |
| Walk | on foot inside a vertical painting: step-bob, slow push or drift, living light on top | `TourScene` kind `walk` |
| Sound + music | all synthesized: ambience recipes per scene + santoor/tanpura in a raga | `scripts/tour_sound.py` |
| Everything | timeline, renders one at a time with time + memory, dissolves, loudness | `scripts/tour.py` |

## Steps

1. **Research first** (facts on screen need a source). Use a cheap subagent (Sonnet) to write
   `idea-generator/strategy/<city>-city-tour-<date>.md`: famous places, which bank / area, **vehicle or foot only**,
   current status (closed bridges, repairs, fees; give source dates), timings, how people really move, sounds of each
   place. Example: `idea-generator/strategy/rishikesh-city-tour-2026-11-14.md`. Mark anything unconfirmed.
2. **Plan the stops** (5–7 places, 60–90 s). Real geographic order, the honest mode between stops, time of day
   moving forward (afternoon → sunset → night finale works well). Show the plan to the user in one table
   (stop · ride or walk · what moves · label) and continue unless they change it. Name the job
   `<YYYY-MM-DD>-<city>-tour` (studio naming rule).
3. **Art** (state the count first, current ChatGPT account; `chatgpt-image-sheets`, one conversation for one style).
   Prompts: `prompts/scenes/rishikesh-ride.md` (style block) and the prompts logged in `jobs/2026-11-14-rishikesh-ride/images.md`.
   - Walk scenes: **PORTRAIT 1024x1536**, first-person eye level, on foot, people from behind, no readable text,
     "keep the top 15 percent mostly sky".
   - Ride scenes: **LANDSCAPE 1536x1024**, flat side-on panoramic street "that can slide sideways past a vehicle window".
   - Real people: no faces in detail, no likeness of anyone; murals/posters without faces or letters.
   - The auto frame, garland and roadside props are shared and already exist in `public/tour/` (no new art needed).
   Save to `assets/incoming/<video>/`, then prepare into `public/doc/<video>/`: portraits resized to 1280x1920,
   landscapes to 2642x1761, light unsharp mask (see `jobs/2026-11-14-rishikesh-ride/prep_tour.py`).
   Look at each painting once on a grid (128 px lines) to read fx coordinates.
4. **Write `jobs/<video>/tour.json`** (copy the Rishikesh one). Top: `art` (`doc/<video>/`), `xfade` 0.7, `music`
   {`raga`: `yaman` (evening) | `bhupali` | `pahadi` (hills, folk), `sa` Hz}, `sources`. Then:
   - `scenes[]`: `id`, `kind` walk|ride, `img`, `frames` (30 fps; rides ~192, walks 228–372), `label` [name, CAPS line],
     walk: `motion` arrive (steps in, then stands) | forward (keeps walking, bridges/lanes), `vp` [x,y] vanishing point in
     painting px, `dx` drift; ride: `fg` prop indices 0–5 (pole, tree, street lamp, pole, bougainvillea, shrine), `night` 0–1.
     `hop: false` = no map hop before this scene (an auto ride that arrives at a place you then walk into).
     `music` dB under this scene (default walk -6, ride -7; -26 under an aarti or kirtan that has its own music).
   - `fx[]` (painting px): `glow` (lamps, bulbs, sun; `flick` 0–1 for flames), `smoke` (incense, chai, kadhai),
     `sparkle` (water glints; `drift` for flowing water), `embers`, `stars`, `rays` (light shafts), `leaves`, `petals`,
     `rain`, `birds` (`circle` for kites), `pigeons` (a flock lifting off), `butterfly`, `warm` (lamp light on a crowd).
   - `sound[]` per scene: layers and timed events, listed at the top of `scripts/tour_sound.py`
     (engine, river, wind, steps stone|glass|deck|leaves|sand, birds incl. koel/kite/pigeon/parrot, crowd, leaves, cicadas,
     sizzle, guitar, radio bhajan, traffic, rain, water, aarti, kirtan; events horn/horn2/beep/scooter/bell/smallbell/
     koel/kite/clink/cowbell/conch/tok). `{"layer":"file","path":"video-studio/inbox/<rec>.wav","from":12}` drops in a
     REAL recording for that scene: prefer the user's own recordings whenever they exist.
   - `map`: `title`, `sub`, `end_sub`, `end_line`, `note`, `end_notes` (sourced status lines, e.g. a closed bridge),
     `river` {pts, width, label} or none, `areas` (lakes, sarovar, parks), `roads`, `hills`, `bridges` (closed: true draws
     a red cross), `pins` (id, at, name, sub, label [x, y, align]), `start` pin id, `finale` pin id (a flame lights up),
     `legs[]` {mode walk|auto|boat, pts}: one leg per hop, in order. Canvas 1080x1920; keep labels inside x 30–1050
     and important things above y 1600 (phone UI covers the bottom). The map is schematic; the note says so.
5. **Check, then stills:** `../audio-studio/.venv/bin/python scripts/tour.py <video> check` (art files, legs vs hops,
   timeline), then `... stills` → `out/tour/<video>/stills.jpg`. Look once: labels readable, fx on the right spots,
   map labels inside the frame.
6. **Build:** `... all` in the background (sound → renders one at a time → assemble). Never run another render or
   ChatGPT generation alongside it. Output: `out/tour/<video>/<video>.mp4` (1080x1920, -14 LUFS, -1.5 dBTP) and
   `<video>_preview.mp4` (under 30 MB, for the phone). Fix one scene: `... render s3` then `... assemble`.
   Change only sound: `... sound` then `... assemble`.
7. **Report** with the table from `out/tour/<video>/measure.txt` (time + memory per part: user rule), the frame strip
   `strip.jpg`, and honestly: not watched playing, sound not heard, sound is synthesized (not the place's real sound),
   landmarks painted from description, status facts and their dates. Write `jobs/<video>/description.md`
   (title, description, credits, every on-screen fact with its source; example in the Rishikesh job).

## Rules

- One render at a time; report wall time and extra memory per part (`measure.txt`). Map pages render in ≤3 s chunks
  (the canvas engine leaks memory on long runs; a 15 s single run was killed on 14 Nov).
- Paintings are never warped (no mesh motion: user rule). Life comes from light, particles, birds and the camera step.
- Slow dissolves only (0.7 s); no zoom-out or swipe transitions.
- Labels in Roman Hinglish; place name + one short line. Facts on labels/end notes need a source in the research file.
- Do not show a closed place as open (Rishikesh: Ram Jhula closed July 2026, shown with a red cross, crossed by Janki Setu).
- Sound is designed, not recorded: say so in the description; offer to swap in the user's own ride recordings.

## Measured (14 Nov 2026, this laptop, base use ~5.3 GB)

Painted scene: 15–26 s each, +1.3–1.6 GB. Map chunk (3 s): ~9 s, +1.4–2.1 GB. Sound (74 s): ~22 s, +0.4 GB.
Join with dissolves: ~2 min, ~2 GB, 5 cores. A 74 s reel ≈ 6.5 min machine time + ~15 min for 5–7 ChatGPT paintings.
