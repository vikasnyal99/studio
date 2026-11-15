---
name: anim-director
description: Plan any animation before making it - load the video (or the part/span) it is for, recommend the style per part (puppet characters, war map, history map, AniDoc 2.5D, paper collage, flat-vector explainer, Manim, hand-drawn, close-up panels, Blender 3D), then write the world bible and character bibles and hand off to the right engine. Use first for every "animate this", "animation chahiye", "kaunsa style", "is part ke liye animation", documentary / explainer / investigative / political / history / war-strategy animation, and before animate-shot, doc-animation or closeup-shots start art.
---

# Animation director (plan first, then animate)

Work in `/home/vikas/Desktop/studio/animation-studio`; read its `CLAUDE.md`. Shared files:
`director/styles.md` (style menu + engines), `director/world-bible.md`, `director/character-bible.md`,
`vendor/README.md` (third-party engines and how to run them here). CPU only, 1080p, no paid services
besides the current ChatGPT account.

## 1. Load the context (before any idea)
- Video name `<YYYY-MM-DD-slug>` and the span (whole / `m:ss–m:ss` / scene names). If not given, ask once.
- Read `../video-studio/videos/<video>/script.txt` (small) and grep only the span from
  `timing/timeline.txt` (`awk '$1>=FROM && $1<=TO'`). Never open `words.txt` or `hf/` whole.
- Read `scenes.json` lines around the span (what is already on screen before/after), `research/sources.json`
  and the project memory note for that video. A script from idea-generator: its `final_script.md`.
- Not a video-studio video (YouTube link / recording)? Follow `animate-shot` step 1 to get audio + timing first.
- Whisper Hindi is unreliable: confirm the beats in plain words with the user.

## 2. Recommend the style per part
Split the span into parts (hook, context, people scene, battle, evidence, numbers, payoff). For each,
pick one letter from `director/styles.md` and say WHY in one line. Give your recommendation, not a survey.
Show the user a table: part · time · style · reference channel · what moves. Ask once (AskUserQuestion)
only if two styles are genuinely close; otherwise state the plan and continue.

## 3. World bible → `jobs/<video>/world.md`
Copy `director/world-bible.md` and fill it from the script and sources: beats with "what moves inside
the frame", era/place facts with sources, palette (hex), line/texture, lighting, places as layered plates,
material culture by rank, cast list. Mark anything unsourced `(design choice)`. **Stop for approval.**

## 4. Character bibles → `prompts/characters/<name>.md`
Reuse an existing bible when the character exists. New ones: copy `director/character-bible.md`: who,
silhouette, CHARACTER DNA, then sheets in order (turnaround → expressions → mouth set A–H,X → eyes →
parts sheet → action poses). Puppet (P) and talking characters need the parts + mouth sheets; keyframe-only
styles (D, F, C) need turnaround + expressions + action poses. No AI likeness of a real living person.
Write the prompts in the existing `## Prompt <ID>` format and state the image count before generating
(`chatgpt-image-sheets` or the Claude image route in `../docs/ASSISTANTS.md`). Approve each sheet before the next.

## 5. Hand off to the engine
| Style | Go to |
|---|---|
| P puppet | `src/puppet/` rig (not built yet: build it on the first approved parts sheet, test on 10 s, then reuse). Mouth from `~/tools/rhubarb/rhubarb -r phonetic -f json <slice.wav>` (slice from `npm run brief`). |
| T 3D war map (real terrain) | `war3d-map` skill (`scripts/terrain.py`, `node scripts/war3d.mjs`). |
| S Flat silhouette (shapes, peg people, drawn in code) | `flat-silhouette` skill (`src/flat/kit.tsx`, `node scripts/comp.mjs`). |
| R City tour (ride, then walk; sketchbook map; synthesized place sound) | `city-tour` skill (`scripts/tour.py`, `src/tour/Tour.tsx`, `scripts/tour_map.mjs`, `scripts/tour_sound.py`). |
| W war map / M history map | `node scripts/war.mjs` / `node scripts/histmap.mjs` (types at top of `src/war/War.tsx`, `src/histmap/HistMap.tsx`); free map tiles via `vendor/skills/remotion/remotion-maps` (MapLibre / static). |
| D documentary | `doc-animation`, adding a living layer (blink, breath, cloth, a moving hand) on character keyframes |
| C collage / evidence | `proof-shots` + collage themes from `vendor/skills/collage-notes/prompt-guide.md` |
| K flat-vector explainer | read `vendor/skills/gsap-explainer/SKILL.md` + `explainer-assets`, build as a HyperFrames composition |
| N numbers | `vendor/skills/manim-composer` → `vendor/skills/manim`; render `~/tools/manim-venv/bin/manim -qh` |
| H hand-drawn | `vendor/skills/handdrawn/SKILL.md` (film template + `CLAUDE_ANIMATION_LIB`) |
| F fight Short | `closeup-shots` |
| B Blender | `scripts/blender/`, EEVEE, ≤8 s shots; checklist `vendor/skills/blender-notes/` |
Remotion work follows `vendor/skills/remotion/SKILL.md`. Every shot must have something moving inside
the frame, not only the camera. Look at `--still` contact sheets before full renders; long renders in background.

## 6. Deliver and report
Inserts: `npm run brief` / `npm run deliver` (animation-studio `CLAUDE.md`). Short reply: what was made,
where, which style per part, what was not checked, what the user must decide.
