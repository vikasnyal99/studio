---
name: mythology-reel
description: Make a 9:16 mythology reel (Instagram Reel + YouTube Short, ~60-80 s) in the user-approved Pashupatinath style — the user's own recording (or an AI narration from the vikas-voice skill when no recording is given) cleaned and approved FIRST, then painted ChatGPT keyframes animated with pose/expression steps on a locked background (2-4 per character scene), slow blinks, screen shake + soft fitting sound only on action beats, a painted map with pins on painted temples, Devanagari captions, title + end card, and a ducked music bed. Use for "mythology reel", "reel banao", "Pashupatinath jaisa video", "Shakti Peeth / Panch Kedar style", "is story ka reel", a recorded mythology script in Downloads/inbox, or "/mythology-reel <story>".
---

# Mythology reel (Pashupatinath style)

Approved by the user on 27 Nov 2026 ("I like this final Pashupatinath video and audio style"). Worked examples, in
order of quality: **Pashupatinath** (`src/jobs/2026-11-25-pashupatinath/PashuReel.tsx`, the template),
Shakti Peeth (`src/jobs/2026-11-25-shakti-peeth/`), Panch Kedar (`src/jobs/2026-11-23-panch-kedar/`).
Work in the `animation-studio` checkout that has `src/posesteps/PoseSteps.tsx` with `Beat.blinks` and
`scripts/align_edit.py` (the main checkout once branch `worktree-panch-kedar-script` is merged; until then
`.claude/worktrees/panch-kedar-script/animation-studio`). Job name `<YYYY-MM-DD>-<slug>` everywhere.

## 0. Script
Use the approved `idea-generator/channels/curious-tail/scripts/<slug>/final_script.md` (spoken Hindi sentences, ~160 words
≈ 1 min, facts checked, folk tradition marked "kehte hain", caption + hashtags drafted). If there is none, write it
first and get approval.

## 1. Voice — STOP for approval before any art
- **User recording given** (Downloads / `video-studio/inbox/`): copy it unchanged to `video-studio/inbox/<slug>.m4a`,
  then follow `/vikas-voice` **Route A**: DeepFilterNet → `voicefix.py` (Urmila tone) → `islands.py` to list every
  phrase → cut repeated / broken takes, keeping the LATER full take (`cuts.json` + `cut_fumbles.py`) →
  `COMP=0 polish.sh` → `intelligibility.py` against a Devanagari `script_spoken.txt` (must not drop) → `blips.py` = 0.
- **No recording**: run the **vikas-voice** skill (Route B, Chatterbox "Mystery" style; `--ref` the user's sample if given).
- Deliver `~/Desktop/voice-test-<slug>/<slug>_YOUR_VOICE_polished.mp3` + the list of cuts (time + what was removed)
  and **wait for the user's approval**. No art before that.
- After approval: `public/doc/<job>/voice_full.wav` (the polished WAV). The phrase start times from `islands.py`
  on the final file are the timing for scenes and captions (voice times; the reel adds `LEAD = 0.4`).

## 2. Art plan (state the image count before generating)
One beat per spoken idea, ~10-12 painted keyframes + a cast sheet + a map, plus 8-15 edits. Prompts in
`prompts/scenes/<slug>.md` (STYLE + CHARACTER DNA, same look as the examples). Reuse earlier jobs' frames when the
story repeats (Pashupatinath reused Panch Kedar's Kedarnath, Bheem and sinking-bull frames).
- **Cast sheet** first in a new ChatGPT chat, attaching an earlier cast sheet for style (e.g. Shakti Peeth `CAST1.png`).
- **Frames** in that chat via a JS queue: type → Return → wait until the visible "Stop" button is gone → save the
  newest `Generated image` (scroll to it first; ChatGPT keeps only ~2 images loaded; skip if its src equals the last
  saved) with a chosen file name into Downloads → move to `assets/incoming/<job>/`.
- ChatGPT silently skips prompts that read as death / violence to a deity (no reply at all): reword to light, objects,
  reactions (e.g. Sati's death = the fire rising as a column of light + her garland on the floor). Check for a reply.
- **Map**: a painted parchment map with small glowing temples painted at the places + empty space around them.
- Look at every batch as a contact sheet; redo drifted characters.

## 3. Animation edits (the part the user cares about most)
In a SECOND chat, attach the base PNG and send "Edit this attached image. Keep EXACTLY the same camera, framing,
scale, background, lighting, colours, clothes and character design... Change ONLY: ...". Per character scene make
**2-4 steps** so no pose holds longer than ~1.5 s (user: a pose held ~5 s "lost interest"):
- expression changes (smile → worry, raised eyebrow on a "twist", laugh, tear, eyes closed in prayer)
- small pose changes (turn to each other, hand gesture while talking, hold hands, point, raise a lamp)
- action keys (foot raised → stomp, grab → snap, reach → throw)
- an **eyes-closed** version for blinks
Then, for EVERY edit:
- `../video-studio/.venv/bin/python scripts/align_edit.py BASE.png EDIT.png public/doc/<job>/EDIT.png` — warps it onto
  the base (ChatGPT edits come back rescaled: a 6 % smaller Daksha read as a zoom in/out and the user rejected it).
  Check the printed scale ≈ 1.000.
- Blink overlays: `scripts/blink-patch.py BASE.png BASE_blink.png public/doc/<job>/BASE_blink.png --box x0,y0,x1,y1`
  with the eye box marked BY HAND from a gridded face crop (auto-detect usually picks jewellery); check with `--show`.
  Skip a blink if the edit did not really close the eyes.
- Bases to `public/doc/<job>/<name>.jpg` (`ffmpeg -q:v 2`). Look at before/after sheets.

## 4. Reel code — copy `PashuReel.tsx` + `entry.tsx` to `src/jobs/<job>/` and edit
- `beats`: one per scene; `cam` nearly still (`z` max 1.04, no zoom in/out); `fadeIn/fadeOut` 0.45 dissolves.
- `steps`: `{at, src, whole: true, blend: 0.3-0.5}` for pose/expression swaps (aligned edits are whole frames);
  `blend: 0.04-0.05` for impact keys. The engine keeps the previous whole picture under a new one while it fades.
- `blinks`: `[{src: 'X_blink.png', at: [t1, t2]}]`, about one per 3-4 s, only while that base frame is showing.
- Action beats only: `fx.shake` (impact 22-34, small 8-16), `flash`, `punch` 0.04-0.07, `dust`, `pebbles`, `impact`,
  `rumble`, `glow` with `burst` for divine moments. Nothing on calm scenes.
- **Map**: fit the full map width (`MAP1_fit.jpg` 1080x1920, map scaled to 1080 wide, blurred parchment above/below),
  `w: 1080, h: 1920`, camera still; pins by pixel `tp(px, py)` ON the painted temples; labels `side` left/right/above
  so they never overlap; check a still.
- Captions: Devanagari, the user's exact spoken words, one short chunk at a time, gold `KEYS`; title card on the hook;
  end card one line.

## 5. Sound (subtle, only where something happens)
- Music: `Stay the Course` (series music, CC BY 4.0) via `make_bed.sh` (−24 LUFS, sidechain-ducked under the voice,
  1 s fade in, fade out over the end card) unless the user picks another track (offer 30 s voice-over previews).
- SFX, synthesized, soft, one per action beat, volume 0.3-0.5: `scripts/sfx_shaktipeeth.py` (thunder, fire_roar,
  whoosh, stomp), `scripts/sfx_pashupatinath.py` (crack, shimmer) + Panch Kedar `rumble.wav`. **Never short low
  thuds / heartbeats** (the user hears them as blips). No ambience under calm scenes.

## 6. Render + check + deliver
- Stills of each pose change, the map and the action keys first; then
  `npx remotion render src/jobs/<job>/entry.tsx <Comp> out/jobs/<slug>_raw.mp4 --concurrency=2` (one render at a
  time, report time + peak memory; ~3.3 min / 0.73 GB for 76 s).
- Audio: `loudnorm=I=-14:TP=-1.5:LRA=9` re-mux (video copy) → `~/Desktop/voice-test-<slug>/<slug>_final.mp4`;
  `blips.py` = 0; `intelligibility.py` with the 0.4 s lead trimmed (reel ≈ voice − 0.03).
- Send a CRF-26 preview; keep the previous version as `_v1` when re-rendering after feedback.
- Upload/schedule only when the user says so (YouTube Curious Tail as a Short + Instagram @curioustail99, texts in
  `out/upload_<x>/post_texts.md`, music credit in both). See memory notes for the upload method.
