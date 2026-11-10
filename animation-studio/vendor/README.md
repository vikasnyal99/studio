# Vendored animation skills (third-party, read by `anim-director`)

These are copies of open-source agent skills, kept here so the studio's own `anim-director` skill can
route to them. They are NOT registered as Claude skills on purpose: their triggers ("explainer video",
"animate this story") would compete with make-video / animate-shot. Read a folder's `SKILL.md` when
`director/styles.md` points to it. Fetched 7 Nov 2026; update by re-cloning and diffing.

| Folder | Source (commit) | Licence | Used for | Local notes |
|---|---|---|---|---|
| `skills/remotion` | github.com/remotion-dev/skills `skills/remotion-best-practices` (a2824c6) | Remotion's own terms: see `remotion/remotion-license/` | Remotion best practice, maps, captions, render | Written for 4.0.541; we run 4.0.537. Its voiceover.md uses ElevenLabs: ignore (user's own voice). Mapbox/Cesium need keys: use MapLibre or static map. |
| `skills/manim`, `skills/manim-composer` | github.com/adithya-s-k/manim_skill (cef0450) | MIT | Data, logic, timeline beats | Manim CE 0.22.1 at `~/tools/manim-venv/bin/manim` (render `-qh` = 1080p). Hindi text: use `Text(..., font="Noto Sans Devanagari")` if installed, else Roman Hinglish. |
| `skills/gsap-explainer`, `skills/explainer-assets`, `skills/retention-pass` | github.com/BusyBee3333/animated-explainer-skills (c1dd704) | MIT | Kurzgesagt-style flat vector worlds, SVG character factories, retention pass | Its player uses setTimeout + screen recording. Port the GSAP timelines to HyperFrames for exact frames. `tools/vo-generate.py` (ElevenLabs) is not used. `inline-gsap.py` fetches GSAP 3.13 from jsDelivr into `vendor/`. |
| `skills/handdrawn` | github.com/buildwithhanif/claude-animation-skill (4ddb8c8) | MIT | Brush/watercolour hand-drawn films, bean-body rigs, IK, hit-stop/shake fx | `npm install` done (node_modules ignored). Copy `templates/film-template.mjs` into the job and set `CLAUDE_ANIMATION_LIB=<this folder>/lib`. Smoke test: 120 frames in 8 s. |
| `skills/blender-notes` | github.com/sunxiayi/make-blender-education-video-skill, two reference files only | MIT | Quality and story-pattern checklists for Blender shots | The full skill was not installed: it forces English Kokoro TTS and 4K, which clash with the studio rules. |
| `skills/collage-notes` | github.com/Alisa0808/vox-director, `references/prompt-guide.md` only | MIT | Paper-collage theme presets and prompt structure for ChatGPT art | The full skill was not installed: every step needs a paid Atlas Cloud API key. |

Tools installed outside the repo: `~/tools/rhubarb/rhubarb` (Rhubarb Lip Sync 1.14.0; use `-r phonetic` for Hindi),
`~/tools/manim-venv/` (Manim CE 0.22.1), `~/tools/blender-4.2.23-linux-x64/` (already there).

Considered and left out: Spine skill (non-commercial licence), Meta AnimatedDrawings (archived, Docker, heavy),
HyperFrames `style-sampling` / `reverse-any-video` (paid Pro plan), Lottie skill (needs its own player project),
Rive (manual editor), image-to-video and avatar services (cloud/paid).
