# Style menu — which look for which video part

Every look below runs on this laptop's CPU (no GPU), at 1080p, without a paid service other than the
current ChatGPT account for art. Pick per PART of a video, not per video: one documentary can open
on a war map, cut to a puppet scene, then to collage evidence and a Manim data beat.

## Quick picker (use case → style → engine)

| Video part / use case | Recommended style | Engine (where it lives) | Reference to show the user |
|---|---|---|---|
| History story with people (kings, court, a deal, a betrayal) | **P · Cut-out puppet**: jointed characters, blinks, lip sync, gestures, walk cycles; strong close-up cuts for drama | Remotion puppet rig (`src/puppet/`, being built: see "Status") + Rhubarb + `closeup-shots` cutting | youtube.com/@OverSimplified |
| Battle, campaign, generals' strategy | **W · War map**: painted terrain, army blocks of soldier sprites that march/clash/rout, arrows, forts | `src/war/War.tsx` · `node scripts/war.mjs` (exists) | youtube.com/@KingsandGenerals |
| Empire growth, routes, "where" questions | **M · History map**: parchment map, territories spreading, campaign arrows, year counter | `src/histmap/HistMap.tsx` · `node scripts/histmap.mjs` (exists); vendor `remotion/remotion-maps` (MapLibre/static map are free; Mapbox/Cesium need keys, skip) | youtube.com/@KingsandGenerals |
| Documentary / true story / mood / crime reconstruction | **D · AniDoc 2.5D**: cinematic painted keyframes, parallax, living light, CCTV/TV frames, year cards, now WITH moving parts (blink, breath, cloth, smoke, a hand that moves) | `doc-animation` (`src/doc/Doc.tsx`) + puppet parts for the living layer | youtube.com/@anidoc28 |
| Investigative / political / news / "who said what" | **C · Paper collage**: real photos cut out, torn paper, newsprint, halftone, marker circles, tape, stamps | Remotion `proof-shots` + collage layers; prompt themes in `vendor/skills/collage-notes/prompt-guide.md` | youtube.com/@Vox |
| Explainer (economy, policy, science, "how it works") | **K · Flat vector world**: simple shapes, populations of tiny characters, everything gently alive, squash/stretch, morphs | GSAP patterns from `vendor/skills/gsap-explainer` + `explainer-assets`, rendered frame-exact with HyperFrames (video-studio has it) | youtube.com/@kurzgesagt |
| Numbers, logic, timelines, comparisons, formulas | **N · Manim**: graphs, arrows, counters, step-by-step reveals | `vendor/skills/manim` + `manim-composer`; `~/tools/manim-venv/bin/manim` | youtube.com/@3blue1brown |
| Mythology, folk tale, poetic / emotional moment | **H · Hand-drawn brush + watercolour**: lines that draw themselves, paper grain, boil | `vendor/skills/handdrawn` (node canvas, frame-exact) | studio.blender.org/films/hero/ (Grease Pencil) |
| Fight / action Short | **F · Close-up panels** (user's favourite) + hit-stop, shake, sparks, speed lines; puppet limbs for the punch itself | `closeup-shots`; fx ideas in `vendor/skills/handdrawn/lib/fx.mjs` | jobs/2026-10-23-dev-tanwar-short/ |
| Fort, city, terrain flyover, object you must see from all sides | **B · Blender 3D (CPU)**: low-poly or painted cards in 3D space, EEVEE, short shots (≤8 s) | `scripts/blender/` (Blender 4.2 in `~/tools`); read `vendor/skills/blender-notes/` | output/urmila_3d_short.mp4 (video-studio Urmila job) |

## Channel defaults (start here, then adjust per part)

- **Udit Naagar (history, Gurjar/Rajput, wars)**: W for battles, M for empire spread, P for people scenes,
  D for openings and mood, real documents/inscriptions first (see history-video-mix memory).
- **News / politics Shorts and full videos**: C for claims and evidence, K for "how it works", N for numbers,
  P only for satire-free neutral re-enactment (never a real politician as a cartoon unless the user asks).
- **Movies Fanatic (trailers, mythology)**: real frames first; H or D for mythology retellings.

## Rules for every style

- Real faces → real, free-licence or user-supplied photos (credited) in C or D. Never an AI likeness of a
  real living person. Historical figures without a portrait: a clearly illustrated, generic design.
- Facts on screen need a source (see `docs/PRODUCTION.md`).
- No gore. 1080p only. Renders over a minute run in the background.
- Motion inside the frame beats camera motion: every shot needs at least ONE thing that moves on its own
  (eyes, mouth, hand, cloth, flag, smoke, crowd, army, arrow, counter). A shot with only a pan/zoom is a still.

## Status (7 Nov 2026)

Working now: W, M, D, C (proof-shots), F, B, N (Manim smoke-tested), H (template smoke-tested), Rhubarb
(`~/tools/rhubarb/rhubarb -r phonetic`, tested on Hindi narration).
P puppet rig: first version in `src/puppet/Puppet.tsx`, tested 7 Nov on Urmila (`Urmila-puppet`); tools `scripts/cut-parts.py`, `rig-parts.py`, `align-patches.py`, `still-frames.mjs`.
P v2 (7 Nov): painted characters must NOT be cut at elbows/wrists — ask for each arm as ONE piece (shoulder→fingers) and a torso
WITH shoulders, then bend it with `src/puppet/Mesh.tsx` (`mesh: {joints}` on a Bone: smooth skin-like bends, no seams).
Big actions (namaste, standing up) = 2-3 full-body pose drawings + a short smear-dissolve, not limb rotation. Acting curves:
`act()` (wind-up, overshoot, settle) and `lag()` (follow-through) in Puppet.tsx. Flat cut-out and leather shadow-puppet looks
can use plain rigid joints (round joints / pivot holes are part of the look). Style test of all four: `Urmila-style-*`
(`src/jobs/2026-11-04-urmila/StyleTest.tsx`). User's pick (7 Nov): a MIX for mythology: AniDoc keyframes for reveals,
pose drawings (mesh-bent locally, e.g. `PoseImg` bow/nod) where a limb must move, lip-sync puppet close-ups for dialogue
(their favourite part). Never put a head from one drawing on a body from another: the face must come from the same sheet
as the body (the bend-rig head mismatch). Reference: `Urmila-mix` (`src/jobs/2026-11-04-urmila/Mix.tsx`).
After cutting any parts sheet, run `scripts/clean-parts.py <dir> --sheet <sheet> --hair <hair parts> --neck head:<px>`
(add `--warm` for silver/white hair): removes the grey-paper halo and fades the neck into the chest so the throat
joint doesn't show. Shoulder/arm cut ends that peek out: shade them dark (behind hair) rather than delete them.
K needs a small adapter, because gsap-explainer's own player uses a setTimeout clock and screen recording.
Port its GSAP timelines into a HyperFrames composition so every frame renders exactly.

Living faces on painted keyframes (7 Nov; 8 Nov: user rejected the mesh motion as unnatural — keep ONLY the drawn blinks / eyes opening): ask ChatGPT for the same frame with only the eyes closed, align it with
`scripts/blink-patch.py` (pick eye boxes from a grid; the auto-finder misses far eyes), blink it every 3-5 s, and move brows / mouth
corners a few pixels on the mesh (`faces` in `src/jobs/2026-11-04-urmila/Full.tsx`). If ChatGPT moves the head, ask again with
"pixel-aligned, do NOT tilt the head".
