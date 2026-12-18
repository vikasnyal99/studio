---
name: mythology-reel
description: "Make a 9:16 mythology reel (Instagram Reel + YouTube Short) in the user-approved Pashupatinath style: the user's own recording only (no AI voice), cleaned and approved first, then painted keyframes animated with pose/expression steps, slow blinks, screen shake and soft sound only on action beats, a map with pins on painted temples, Devanagari captions and a ducked music bed."
---

Instruction location: resolve this installed skill's symlink; its parent `docs/codex-skills/` belongs to the primary Studio instruction root (currently `/home/vikas/Desktop/studio`). Read that root's `docs/CODEX.md` and AGENTS.md. If the selected working checkout lacks the migrated docs or AGENTS.md, use those from the instruction root and its own project CLAUDE.md for command contracts. All media commands and `<studio-root>` placeholders refer to the selected working checkout.

Resolve `<studio-root>` from the current workspace: use the ancestor containing the four studio folders. When outside this repo, the installed source is `/home/vikas/Desktop/studio`.

The full recipe is the Claude skill `<studio-root>/animation-studio/.claude/skills/mythology-reel/SKILL.md`; follow it step by step. Summary:

1. Script: the approved `idea-generator/channels/curious-tail/scripts/<slug>/final_script.md`.
2. Voice first: the user's recording → copy unchanged to `video-studio/inbox/`, clean it (denoise, tone match, cut repeated takes keeping the later full one, EQ polish without compression, clarity and blip checks; tools in ~/.local/share/studio-tts/voices/vikas/tools). No AI voice (user, 30 Nov 2026): with no recording, ask the user to record and wait. Deliver the MP3 + list of cuts and wait for the user's approval before any art.
3. Art: state the image count; cast sheet, ~10-12 painted 9:16 keyframes and a parchment map with painted temples through the user's ChatGPT session; reword prompts that read as death or violence to a deity (they are skipped silently).
4. Animation: 2-4 pose/expression edits per character scene (no pose longer than ~1.5 s), eyes-closed edits for blinks; warp every edit onto its base with `animation-studio/scripts/align_edit.py`; blink overlays with `scripts/blink-patch.py` and hand-marked eye boxes.
5. Reel code: copy `src/jobs/2026-11-25-pashupatinath/` and edit beats (camera nearly still, whole-frame pose steps, blinks every 3-4 s, shake/flash/dust only on action beats), captions, map pins by pixel on the full-width fitted map.
6. Sound: `Stay the Course` bed ducked under the voice; soft synthesized SFX only on action beats (`scripts/sfx_shaktipeeth.py`, `scripts/sfx_pashupatinath.py`); never short low thuds.
7. Render one at a time, check stills first, loudness −14 LUFS / TP −1.5, preview to the user; upload or schedule only when asked.
