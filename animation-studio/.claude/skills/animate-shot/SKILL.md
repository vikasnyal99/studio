---
name: animate-shot
description: Entry point for "animate this" from ANY project: make an animated Short or shot from a narration (a YouTube link, a recording, or a span of a video-studio video) using animation-studio. Use for "animate this", "animation chahiye", "make this as a short using animation", keep-the-audio requests.
---

# Animate with animation-studio (from any project)

**Plan first with `anim-director`**: it loads the video/span, recommends the style per part (`director/styles.md`),
writes the world and character bibles and names the engine. The steps below are for getting audio and delivering.
Older method pick (still valid inside the director's plan):
- **Story / documentary / explainer beats** (true events, people, places, history; 16:9 inserts or long-form) → `doc-animation`
  (AniDoc look: cinematic keyframes + slow 2.5D moves, labels, year cards). Its own steps replace 3-5 below.
- **Fights and fast action Shorts** → close-up storyboard edit (`closeup-shots`), which the user liked far more than rigged puppets.
Work in `/home/vikas/Desktop/studio/animation-studio`; read its `CLAUDE.md` first.

1. **Get the audio** (the user keeps the original audio):
   - YouTube link: download audio only, locally, into a NEW folder: `/home/vikas/Desktop/studio/video-studio/.venv/bin/yt-dlp -x --audio-format wav --no-playlist -o "src.%(ext)s" <url>`
     (a "no JavaScript runtime" warning is harmless). Note the channel/title in your reply.
   - Local file: use it as is. Never modify the user's `voice/` or `inbox/`.
   - Make the video folder: `cd /home/vikas/Desktop/studio/video-studio && .venv/bin/python scripts/new_video.py <date>-<name> --media <wav>`, then
     `scripts/transcribe.py --input videos/<name>/voice/original.wav --output-dir videos/<name>/timing` (takes minutes; read `timing/timeline.txt` once).
2. **Ask once (AskUserQuestion), only what you cannot decide:** which span (whole / from a time / one scene), who the characters are, 9:16 Short or 16:9.
   Ask the user to confirm the story beats in their own words: Whisper Hindi is unreliable. Honour requested audio cuts exactly.
3. **Characters:** reuse an existing sheet in `assets/refs/` or `prompts/characters/` (Neeraj exists); new people are generic designs written as a CHARACTER DNA block in `prompts/characters/<name>.md`. No real person's likeness unless the user supplied it.
4. **Art + edit:** `chatgpt-image-sheets` (check `npm run -s quota` and tell the user the count first), then `closeup-shots` or `doc-animation`.
5. **Deliver:** the finished MP4 goes to `<video project>/videos/<name>/output/`. For a shot inside a longer video-studio video use
   `npm run -s brief -- <video> <shot> <from> <to>` and `npm run deliver` as described in animation-studio's `CLAUDE.md` (silent clip + `clip` scene line).
6. Keep the reply short: file path, what is in it, what was not checked, decisions left for the user.
