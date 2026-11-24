# Panch Kedar — 9:16 reel (2026-11-23-panch-kedar)

Same look as Urmila / Barbarik. Attach `assets/refs/barbarik_cast.png` (style) to CAST1 only; all frames are sent in the
same ChatGPT chat after CAST1. NEW (23 Nov 2026): **pose-step** frames. A pose frame is an EDIT of the previous image:
same camera, background, light and character; only the pose or expression changes. In Remotion the background is locked
to the first frame of each set and only the changed region of the next frames is pasted in (`scripts/posemask.py`).

## STYLE (paste at the top of every prompt)

```
STYLE: cinematic 2D graphic-novel illustration for an animated mythological short film. Semi-realistic Indian faces and proportions,
thin clean dark linework, soft cel shading with painted lighting (cold misty Himalayan morning, low golden sun, divine golden glow),
detailed ancient Indian (Dwapar Yug) settings: high Garhwal Himalayan meadows (bugyal) with snow peaks, deodar forests, mist.
Muted film colours, subtle film grain. Same art style as the attached reference. NOT anime, NOT flat vector, NOT 3D, NOT a photo.
No text, no captions, no logos, no watermarks. No blood, no wounds, no gore.
FRAME: PORTRAIT 1024x1536 (9:16 vertical), one single cinematic shot filling the whole canvas, no borders. Leave a little space
around heads so a slow camera push does not crop them.
```

## CHARACTER DNA

- **BHEEM**: Pandava prince ~40, huge and immensely muscular, broad chest and shoulders, dusky brown skin, short thick black beard,
  thick moustache, long black hair tied in a high knot with a few loose strands, fierce dark eyes under heavy brows, saffron-maroon
  dhoti tied for running, a dark-red uttariya across one shoulder, thick gold armlets and wrist bands, a plain gold neck chain,
  barefoot. No mace in these shots.
- **MAHADEV AS THE BULL**: a large majestic white bull (Nandi-like) with a big rounded hump, long dewlap, short curved horns,
  calm deep dark eyes, the faintest soft golden glow along its back as the only sign it is divine. Looks like a real animal.
- **HERD**: ordinary brown, grey and black hill cattle grazing on the meadow.
- **SETTING**: a high Garhwal meadow near Guptkashi, early morning: wet green grass, mist in the valleys, snow peaks behind,
  scattered rocks, a few deodar trees.

## Prompt CAST1 — Bheem + the bull
Attach: barbarik_cast.png
```
[STYLE] but LANDSCAPE 1536x1024 CAST SHEET: plain flat light-grey background (#BDB8AE), full body, same scale, side by side on one
baseline, nothing cropped, no text: BHEEM standing (left), MAHADEV AS THE BULL in side view (right).
[CHARACTER DNA]
```

## Pose-step sets (KF header first: "Next image, a NEW single shot. Same art style and same characters as the cast sheet above.
PORTRAIT 1024x1536 (9:16 vertical), one cinematic shot filling the whole canvas, no borders, no text, no gore.")

Edit header for a pose step: "EDIT the previous image. Keep EXACTLY the same camera, framing, background, lighting, colours and
character design, pixel for pixel where possible. Change ONLY: ..."

### Set P — Bheem realizes (narration: "Bheem samajh gaye ki yahi Mahadev hain")
- P1 — [KF] Close-up portrait of BHEEM, chest up, 3/4 view facing LEFT, looking left toward something off-screen, calm and watchful,
  mouth closed. Behind him a soft-focus misty green meadow and snow peaks, cold morning light from the left.
- P2 — [EDIT] Change ONLY his expression: eyes opened wide in sudden realization, brows raised, lips slightly parted.
- P3 — [EDIT] Change ONLY his expression: fierce determination, jaw set, eyes narrowed and focused, brows drawn down.

### Set R — Bheem runs (narration: "woh daudkar...")
- R1 — [KF] Full-body SIDE VIEW of BHEEM sprinting toward the LEFT across the misty meadow, mid-stride: right leg far forward,
  left leg pushed back off the ground, arms pumping, body leaning forward, dupatta flying behind, grass and dust kicked up.
  Camera at hip height, Bheem in the middle third, meadow, rocks and snow peaks behind. No motion blur.
- R2 — [EDIT] Change ONLY his legs and arms to the OPPOSITE stride: left leg far forward, right leg pushed back, opposite arm swing.

### Set J — The leap and the grab (narration: "...us bail par kood pade, aur uski peeth kaskar pakad li")
- J1 — [KF] Medium-wide SIDE VIEW: the white BULL standing on the meadow facing LEFT, startled, head turning back; BHEEM in mid-air
  leaping onto it from the right, arms reaching out toward its hump, body stretched, dust and torn grass in the air.
- J2 — [EDIT] Change ONLY: Bheem has landed on the bull's back and grips the big hump tightly with both arms, face straining; the
  bull's front legs buckle and the ground under the bull starts to crack with thin golden light.

### Set S — The bull sinks (narration: "bail bhaag nahi paaya, toh woh dharti mein samaane laga... par Bheem ne peeth nahi chhodi")
- S1 — [EDIT of J2] Change ONLY: the bull has sunk into the cracked glowing earth up to its belly (legs gone), dust and small rocks
  flying, Bheem still on top gripping the hump, teeth gritted.
- S2 — [EDIT] Change ONLY: the bull has sunk further, only the hump and upper back remain above the glowing cracked earth, Bheem
  kneeling on the ground holding the hump with both arms, strong golden light rising from the cracks.

Planned images for the test: 9 (CAST1 + P1-P3 + R1-R2 + J1-J2 + S1-S2).

## Full reel (23 Nov 2026, after the test) — CAST2 + 23 frames; new chat after ~20 images

- CAST2 — Mahadev Shiva + the five Pandavas (Yudhishthir white-gold, Bheem as CAST1, Arjun blue with bow, Nakul/Sahadev twins green/teal).
- K1 — Night: an ancient grey-stone Himalayan temple in the Kedarnath style (not an exact copy) under snow peaks, oil lamps, stars, mist.
- B1 — Dusk: the five Pandavas from the front at the edge of a smoking empty battlefield (no bodies), looking back at it. B2 [edit] heads bowed, grief.
- M1 — The Pandavas small, from behind, kneeling on a rock, looking up at snow peaks and clouds. M2 [edit] clouds part, a vast translucent golden Mahadev above the peaks.
- SH1 — Mahadev in misty snow at dawn facing the viewer, calm and stern, trishul. SH2 [edit] turning away, looking back. SH3 [edit] back turned, walking into the mist, half faded.
- H1 — High meadow near Guptkashi: hill cattle grazing; among them the white bull with the faint golden glow.
- BH1 — Mythic scale: Bheem in a narrow valley between two hills, feet together. BH2 [edit] one leg lifted onto the left hill. BH3 [edit] legs planted on both hilltops, hands on hips.
- U1 — Low angle under Bheem's legs (an arch): the herd walking through. U2 [edit] only the white bull left under the arch, looking up.
- KD1 — Stone sanctum lit by oil lamps: a dark hump-shaped rock (shila) with flowers and bells. No people.
- MAP1 — Hand-painted parchment-style map of the Garhwal Himalaya from a high angle. No text, no labels (names added in code).
- N1 — The five Pandavas in a row (3/4 view) before a small stone Himalayan temple, arms down. N2 [edit] hands rising. N3 [edit] palms meeting. N4 [edit] full namaste, heads bowed.
- SV1 — Mahadev on a snow peak in golden light, hand lowered. SV2 [edit] right palm raised in blessing (abhaya), soft smile.
- END1 — Dawn: five small oil lamps in a row on a snowy ridge, far mountains with tiny temple tops.
