# Urmila — sample D: AI image-to-video (paid service, user signs up)

Sora is closed (sora.chatgpt.com shows "Sora is no longer available", checked 5 Nov 2026), so ChatGPT Plus cannot make video.
A paid image-to-video tool (Kling, Google Veo/Flow, Runway, Hailuo etc. — compare current prices yourself) turns our 3D stills
into 5-10 s clips with real acting. Upload the START IMAGE, paste the prompt, 9:16, 5 s (or 10 s), no audio.
Our narration and music stay ours; the clips come back silent and go into the edit like any other shot.

Start images: `animation-studio/assets/incoming/2026-11-04-urmila/samples/`

| # | Start image | Prompt (paste as is) |
|---|---|---|
| D1 | u3d_p1.png | Night forest, 3D animated film. The young warrior sits on the log keeping watch, slowly breathing, eyes scanning the dark trees; fireflies drift; fog rolls slowly; on the right the fog begins to glow soft blue. Slow camera push-in. Keep the character exactly the same. |
| D2 | u3d_p2.png | He turns his head sharply toward the glowing blue fog on the right and starts to rise from the log, gripping his bow; sparkles swirl in the fog. Camera slowly orbits a little to the right. |
| D3 | u3d_p3.png | The glowing goddess floats gently in the air, her long silver hair and translucent saree flowing as if underwater, stars drifting off her; the warrior stares at her in awe, a slight step back. Gentle camera push-in, magical blue light. |
| D4 | u3d_p4.png | The warrior lowers himself onto one knee and bows his head respectfully; the goddess's light pulses softly; hair and fabric keep flowing. Static camera, slight drift. |
| D5 | u3d_p5.png | Kneeling, the warrior folds his hands and looks up pleading; the goddess slowly reaches her glowing hand toward his face, blue light brightening on him. Slow push-in to a medium close-up. |

Rules for every clip: same characters, no new people, no text, no camera shake, 24-30 fps, 9:16.
If a clip changes a face or adds limbs, regenerate that one; do not use it.
After download: put the mp4s in `assets/incoming/2026-11-04-urmila/ai-clips/D1.mp4 …`; I cut them to the narration
(Doc spec `kind: "clip"`) with our captions, music and light effects on top.
