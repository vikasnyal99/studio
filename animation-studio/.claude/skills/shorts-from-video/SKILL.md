---
name: shorts-from-video
description: Cut vertical 9:16 YouTube Shorts out of a finished video-studio video — self-contained claim/story segments with a hook title on top, Roman Hinglish captions, speaker full-frame on camera shots, graphics shown whole over a blurred fill, progress bar and "full video on the channel" end card. Use for "shorts bana do", "cut shorts from this", "clips for retention", "reels from the video".
---

# Shorts from a finished video (Remotion, in animation-studio)

Composition `ShortCut` (`src/shorts/ShortCut.tsx`); renderer `scripts/shorts.mjs`. First used on
`video-studio/videos/2026-10-23-quraishi-counter/shorts.json` (6 Shorts, 29–57 s) — copy its format.

1. Pick 4–6 segments of the finished video (`output/final.mp4`; its seconds = scenes.json `t`), each one complete idea:
   a hook line or claim at the start, a payoff (verdict, number, question) at the end, 25–58 s. A segment may be several
   `pieces` back to back if a middle part is slow (cut on sentence ends; check the word times).
2. Title: a 2-line question in Roman Hinglish, gold `<b>` on the key word ("13 crore voters<br/><b>illegally</b> delete?").
3. Captions: `[source second, "2–5 words"]`, one per phrase, from `timing/words.txt` times; write clean Roman Hinglish
   (never Whisper's Devanagari), quotes of the other side in "quote marks", gold `<b>` on numbers and verdict words.
   Where `words.txt` is garbled, map times from the raw transcript through `raw/cutmap.json`.
4. `node scripts/shorts.mjs <video> --still` → one PNG per Short in video-studio `output/shorts/`; look at them side by side,
   then `nohup node scripts/shorts.mjs <video>` (with sound, crf 16; ~6 Shorts ≈ 15 min).
5. Camera scenes in scenes.json automatically become full-frame speaker shots (`facePos` if the face is off-centre);
   graphics stay uncropped so outlet/date chips remain visible — do not crop them to fill.
6. Context first (user, 24 Oct 2026): a Short that opens straight on "agla daava" loses cold viewers. Prepend a
   5–7 s piece of the speaker saying what this is about (e.g. "Dhruv Rathee ka naya podcast… Dr. S.Y. Quraishi") and set
   `badge` (red pill under the title, whole Short, e.g. "FACT CHECK · Dhruv Rathee × Quraishi podcast"). Keep the total under 60 s.
7. Give the user a title, short description and hashtags per Short (`output/shorts/shorts_upload.txt`).
8. Elegant pacing (user, 13 Nov 2026): no fast or abrupt cuts. ShortCut dissolves piece joins (~0.45 s), cross-fades face <-> screen (0.7 s) and reframe shot changes, and pops captions gently. When directing `shots`, hold each layout (split/fill/card) for at least ~4 s and do not ping-pong face/screen/split.
9. Mixed layout (user, 13 Nov 2026: "simply cropped fit version" was rejected). Set `"auto": true` per Short: real clips are shown WHOLE, never zoomed or cropped (user rejected crop/zoom 13 Nov) in a designed 'frame' (clean background, gold lines, the scene's place/date + quote under it, credit at the bottom) — no blurred video backgrounds; our own animations are re-rendered natively in 9:16 (e.g. Washer `vertical`, override {m:'v',g:{type:'vclip',src}}); articles become a full white page with the real headline typed large (override {g:{headline, crop}}, transcribe the headline exactly); every graphic scene (person, card, timeline, icons, balance, chain, pills, collage, title) is rebuilt natively in 9:16 by `src/shorts/VGraphic.tsx` from its scenes.json data (images + icons copied to public/jobs/<video>/v/). Animated clips (Remotion proofs, washing-machine shots) get an `"override": {"<scene t>": ...}` — a `v` donut/stack rebuilt in 9:16, or `{"m":"fill","h":860,...}` for a big window. Check with `STILL_SECS=2,8,14,... node scripts/shorts.mjs <video> --still`; render with `CONC=2` (4 ran the laptop out of memory). Example: video-studio/videos/2026-11-03-bjp-washing-machine/shorts.json.
