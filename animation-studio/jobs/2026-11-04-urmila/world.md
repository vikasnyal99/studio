# World bible — 2026-11-04-urmila (test part 19.8–40.2 s: Nidra Devi meets Lakshman)

First test of the anim-director flow and the new puppet rig. 9:16, 1080x1920, 30 fps. Narration stays the
existing `voice/narration.wav`. If the user likes it, the rest of the Short follows the same bibles.

## 1. What this part must make the viewer feel
The quiet wonder of a goddess appearing in the forest at night, and Lakshman's sacrifice: he gives up sleep to guard his brother.
Calm, moonlit, intimate; not action.

## 2. Beats (word timings from timing/words.txt)
| # | Time (s) | Narration | What we SEE | What MOVES inside the frame | Style |
|---|---|---|---|---|---|
| 1 | 19.8–21.8 | "kehte hain vanvas ki pehli raat" | Wide: moonlit forest clearing, leaf hut with Ram and Sita asleep, Lakshman kneeling on guard with his bow | fire flicker + glow on Lakshman, fireflies, mist drifting, leaves sway, Lakshman breathes, blinks, head turns slowly toward the trees | P + D |
| 2 | 21.8–25.2 | "Nidra Devi, yaani neend ki devi, Lakshman ke paas aayi" | Mist gathers between the trees; Nidra Devi forms out of stars and floats down | star particles swirl in, her body fades up from the mist, hair and veil float as if underwater, halo pulses; Lakshman's head lifts, eyes widen | P + D |
| 3 | 25.2–26.8 | "Lakshman ne haath jode" | Same wide, slightly closer | Lakshman lays the bow down, both arms rise, hands meet in namaste (swap to the joined-hands piece) | P |
| 4 | 26.8–28.0 | "mujhe 14 saal ke…" | Close-up: Lakshman bust, hands joined at chin | lip sync, brows up, small head bow | P (close) |
| 5 | 28.0–31.8 | (pause) | Same close-up | breath; eyes glance right toward the hut, hold, back to the goddess; a strand of hair moves | P (close) |
| 6 | 31.8–34.4 | "…liye chhod dijiye, mujhe apne bhai ki raksha karni hai" | Close-up continues, slow push in | lip sync, determined brows, head shake "no" on "chhod dijiye" | P (close) |
| 7 | 34.4–37.9 | "neend taali nahi ja sakti, devi boli" | Medium close: Nidra Devi bust | slow sleepy blinks, gentle head shake, lip sync, hair and veil floating, stars drift | P (close) |
| 8 | 37.9–40.2 | "bas kisi aur ko saunpi ja sakti hai" | Same, her palm rises toward camera | forearm + open-palm hand rise; an orb of sleep forms from particles in the palm and glows; slow push to the orb | P + fx |

Lip sync note: the narrator speaks these lines; the characters mouth their own quoted words (beats 4–7). Mouth cues from
Rhubarb (`-r phonetic`) on the narration slice; silent parts get mouth X (rest).

## 3. Era and place
Folk tradition about the Ramayana, told as "kehte hain" (not in Valmiki's text; the narration already frames it that way).
Exile forest (Panchavati / Chitrakoot region is not named in the narration, so the forest stays unnamed). Night, first night of exile, full moon (design choice).
Sources: none needed on screen; no facts are shown as text in this part.

## 4. Look
- Style: **P cut-out puppet** characters on a **D living-layered** forest, matching the approved cast sheet
  (`assets/refs/urmila_cast.png`): cinematic 2D graphic-novel illustration, thin clean dark linework, soft cel shading.
  Not the glossy semi-3D look of the Blender version, because flat-painted parts join more cleanly at the joints.
- Palette: night sky #0E1A2E, moon #F2EBD3, forest teal #1F3B45, mist #9FB4C7, firelight #F2A23A, Lakshman saffron #E08A1E,
  Nidra indigo #3B2F7A / silver #D9DCE8, star glow #BFD4FF.
- Lighting: cool moonlight from top-left on everything; warm firelight from bottom-right only on Lakshman; Nidra Devi lights herself (blue rim on Lakshman after she appears).
- Camera: slow, locked-off wides; one cut to each close-up; slow push-ins only (motion comes from the characters).

## 5. Places
| Place | Description | Layers | Props | Refs |
|---|---|---|---|---|
| Forest clearing at night | ancient trees with hanging roots, a small leaf-and-bamboo hut at the back right, grassy clearing, small campfire | sky+moon · far trees · mid trees + hut (Ram and Sita asleep inside, tiny) · ground · foreground ferns | campfire (animated in code), clay pot, quiver | k09_firstnight.png, k10_nidra.png |

## 6. Material culture (design choices, consistent with the cast sheet)
Exile dress: saffron-ochre dhoti and uttariya, rudraksha mala, leather arm guards, no crown. Leaf hut of bamboo and broad leaves.
Bow of plain wood with a leather grip; quiver of reed arrows.

## 7. Cast
| Character | Role here | Bible | New / reused |
|---|---|---|---|
| Lakshman | guards, pleads | `prompts/characters/lakshman.md` | DNA reused, rig sheets new |
| Nidra Devi | appears, refuses, offers the orb | `prompts/characters/nidra-devi.md` | DNA reused, rig sheets new |
| Ram, Sita | asleep in the hut (painted into the background layer) | `prompts/scenes/urmila.md` | reused |

## 8. Sound ideas
Night crickets, campfire crackle, soft wind; a shimmering chime as Nidra Devi forms; a low warm swell on the orb. Tanpura bed continues.
