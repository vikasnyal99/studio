# Images — 2026-11-23-panch-kedar (pose-step test)

ChatGPT (user's paid account, Chrome), one chat "Create Cast Sheet" (chatgpt.com/c/6b0405db-...). Prompts: `prompts/scenes/panch-kedar.md`.
Pose steps were made with the image viewer's **"Describe edits"** box on the previous image (keeps the picture far better
than a new prompt). Background lock: `scripts/posemask.py` (align + colour match + changed-area alpha).
The Barbarik cast sheet could not be attached (folder not shared with this session): style came from the STYLE text only.

| File | Prompt | Size | Result |
|---|---|---|---|
| CAST1.png | CAST1 Bheem + bull | 1536x1024 | ok: Bheem saffron-maroon + gold, white bull with hump + soft gold glow |
| P1.png | P1 Bheem close, calm | 941x1672 | ok (waist-up, facing left) |
| P2.png | P2 edit: realization | 941x1672 | ok, changed 4.6 % after colour match |
| P3.png | P3 edit: determined | 941x1672 | ok, changed 20.4 % after colour match |
| R1.png | R1 run, side view | 1024x1536 | ok |
| R2.png | R2 edit: opposite stride | 1024x1536 | partly: arms swapped, legs nearly the same; ok for a fast 4-frame alternation. Changed 42.6 % |
| J1.png | J1 leap onto the bull | 1024x1536 | ok: Bheem mid-air from upper right, bull startled |
| J2.png | J2 edit: landed, grips hump, golden cracks | 1024x1536 | ok |
| S1.png | S1 edit: bull sunk to the belly | 1024x1536 | ok |
| S2.png | S2 edit: only the hump left, Bheem kneeling, light from cracks | 1024x1536 | ok |

## Full reel (same chat until image 18, then chat 2 "Create Himalayan Meadow Image" with CAST1 + CAST2 + S2 attached)

| File | Prompt | Size | Result |
|---|---|---|---|
| CAST2.png | CAST2 Mahadev + five Pandavas | 1536x1024 | ok |
| K1.png | K1 Kedarnath-style temple at night | 1024x1536 | ok: lamps, Nandi statue, snow peaks |
| B1.png | B1 Pandavas at the smoking battlefield | 1024x1536 | ok (seen from behind/side) |
| B2.png | B2 edit: heads bowed | 1024x1536 | ok, overlay 19.2 % |
| M1.png | M1 Pandavas kneeling before the peaks | 1024x1536 | ok |
| M2.png | M2 edit: Mahadev in the clouds | 1024x1536 | ok, redrawn (99 %): swapped behind a flash |
| SH1.png | SH1 Mahadev facing, mist, trishul | 1024x1536 | ok |
| SH2.png | SH2 edit: turning away | 1024x1536 | ok, redrawn + 49 px shift: slow dissolve |
| SH3.png | SH3 edit: back turned, fading | 1024x1536 | ok: slow dissolve |
| H1.png | H1 herd + glowing bull (chat 2, refs attached) | 1024x1536 | ok, style matches |
| BH1.png | BH1 giant Bheem in the valley | 1024x1536 | ok |
| BH2.png | BH2 edit: leg onto the left hill | 1024x1536 | redrawn (65 %): whole swap on a ground thud |
| BH3.png | BH3 edit: astride both hills | 1024x1536 | ok, overlay on BH2 (44 %) |
| U1.png | U1 herd under the legs arch | 1024x1536 | ok |
| U2.png | U2 edit: only the bull, looking up | 1024x1536 | ok, overlay 23.5 % |
| KD1.png | KD1 shila in the lamp-lit sanctum | 1024x1536 | ok |
| MAP1.png | MAP1 parchment map, no text | 1024x1536 | ok, 4 painted temples; pins + names in code |
| N1.png | N1 Pandavas before the temple, arms down | 1024x1536 | ok |
| N2.png | N2 edit: hands rising | 1024x1536 | ok, overlay 38.7 % |
| N3.png | N3 edit: palms meet | 1024x1536 | colour drift (64 %, no shift): crossfade |
| N4.png | N4 edit: full namaste, heads bowed | 1024x1536 | crossfade |
| SV1.png | SV1 Mahadev on the summit | 941x1672 | ok |
| SV2.png | SV2 edit: abhaya blessing | 941x1672 | ok, overlay 23.1 % |
| END1.png | END1 five diyas, five temples at dawn | 1024x1536 | ok |

Total for the reel: 34 images (9 test + CAST2 + 24 new).
