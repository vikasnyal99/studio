# Urmila — images (ChatGPT, logged-in Plus account, one chat "Create Cast Sheet Image", 4 Nov 2026)

Prompts: `prompts/scenes/urmila.md` (cast DNA + 27 keyframe lines; each sent with the PORTRAIT style prefix).
Ref attached: `assets/refs/sita_doc.png`. Outputs in `assets/incoming/2026-11-04-urmila/`.

| file | outcome |
|---|---|
| urmila_cast1.png | Lakshman / Urmila / Nidra Devi — approved → assets/refs/urmila_cast.png |
| urmila_cast2.png | Ram / Indrajit — approved → assets/refs/urmila_cast2.png |
| k01–k25 | 1024x1536, used once each |
| k26_hero, k27_alone | 941x1672 (ChatGPT chose size), used |

Notes: Nidra Devi's hair came out dark in k14/k15 (silver elsewhere). k15 is close to k14 in framing; used as a tight crop on the palm/orb.
Total generations: 29.

## Puppet test (anim-director, 7 Nov 2026) — chat "Character Reference Editing", Plus account

Refs attached: assets/refs/urmila_cast.png, then k09_firstnight.png for the backgrounds. Prompts: prompts/characters/lakshman.md
(LK1-3), nidra-devi.md (ND1-3), prompts/scenes/urmila.md (BG1-4). 10 generations, no retries.

| file | prompt | outcome |
|---|---|---|
| lk1_parts.png | LK1 | used; head turned slightly toward viewer, not right (works in the wide) |
| lk2_bust.png | LK2 | used |
| lk3_mouths.png | LK3 | used: 9 mouths + 6 eyes, aligned with scripts/align-patches.py |
| nd1_parts.png | ND1 | used |
| nd2_bust.png | ND2 | used |
| nd3_mouths.png | ND3 | used |
| bg1_sky.png, bg2_trees.png | BG1, BG2 | made; BG2 is real alpha. Not used in the wide, because BG3 came back as a full painting with its own sky; used blurred behind the close-ups |
| bg3_clearing.png | BG3 | used as the main plate (opaque, not a layer) |
| bg4_ferns.png | BG4 | used (real alpha, foreground) |

Parts: scripts/cut-parts.py → public/puppet/urmila/<sheet>/pNN.png; named + measured by scripts/rig-parts.py (map.json → rig.json).
Lip sync: ~/tools/rhubarb/rhubarb -r phonetic on the 19.8-40.2 slice → public/puppet/urmila/mouth.json.

## Style test (7 Nov, 4 looks of the 19.8-26.8 s wide beat) — `assets/incoming/2026-11-04-urmila/styletest/`

| File | Prompt (short) | Outcome |
|---|---|---|
| st_p1_bendparts.png | Lakshman bend-rig sheet: head, torso WITH shoulders, each arm ONE piece shoulder→fingers, legs, bow, hair (Urmila chat) | OK, used by V1 (`lk_bend`) |
| st_p2_poses.png | 3 full-body kneeling poses: bow up / lowering bow / namaste | OK, pose swap in V1 |
| st_a1_key.png | AniDoc keyframe: Lakshman looks up, Nidra forming from stars over the clearing | OK, V2 shot 1 |
| st_a2_key.png | AniDoc keyframe: closer, Lakshman namaste, Nidra offering her palm | OK, V2 shot 2 |
| st_f1_flat_lk.png | Flat cut-out Lakshman parts, profile right, round joints (new chat) | OK, V3 (`lk_flat`) |
| st_f2_flat_nd.png | Flat cut-out Nidra Devi parts, profile left | OK, V3 (`nd_flat`) |
| st_f3_flat_bg.png | Flat folk-style night clearing, hut, fire, moon | OK, V3 background |
| st_s1_shadow_lk.png | Leather shadow puppet (tholu bommalata) Lakshman parts (new chat) | OK, V4 (`lk_shadow`) |
| st_s2_shadow_nd.png | Leather shadow puppet Nidra Devi parts + tree + hut props | OK, V4 (`nd_shadow`) |

9 generations, no retries. Bow pieces needed the colour-distance alpha fix (cut-parts fills the bow's inside).

## 7 Nov: close-up part clean-up (no new images)
`scripts/clean-parts.py` on `public/puppet/urmila/lakshman_cu` (`--hair hair1,hair2,hair3 --neck head:80`) and `nidra_cu`
(`--hair hair1,hair2,hair3 --neck head:60 --warm`). Originals kept in each folder's `_orig/`. lakshman_cu/chest.png: left
arm cut end (x<175, y>250) shaded dark by hand after the script. Lakshman close-up reframed to x 545, scale 2.12.

## 7 Nov: redraws for the full Short (face lock to the approved close-up sheets) — `assets/incoming/2026-11-04-urmila/redraw/`
Same ChatGPT chat as the style test. Each prompt = [STYLE] + FACE LOCK (prompts/scenes/urmila.md "Redraws") + "redraw the attached
old frame, same composition, only fix faces". Attached: lk2_bust.png and/or nd2_bust.png + the old frame.

| File | Old frame | Outcome |
|---|---|---|
| r01_reveal.png (941x1672) | styletest/st_a1_key | OK, faces match |
| r02_poses.png | styletest/st_p2_poses | OK; ChatGPT kept the exact layout, so pose offsets/pivots carried over |
| r03_eyes.png | k02_eyes | OK |
| r04_couple.png | k06_couple | OK, Urmila unchanged |
| r05_storm.png | k19_storm | OK |
| r06_bow.png | k23_bow | OK |
| r07_power.png | k24_power | OK, Urmila unchanged |
| r08_hero.png | k26_hero | OK |
| r09_flight.png | k16_flight | 2nd try (1st: "Something went wrong while generating"); OK, silver hair |
| r10_chamber.png | k17_chamber | OK, Urmila unchanged. Total 11 generations (10 + 1 retry) |

## 7 Nov: eyes-closed frames for blinks / facial life — `assets/incoming/2026-11-04-urmila/blink/b_*.png`
Prompt: "EDIT the attached image… only the eyes closed… same everything" (one per frame). `scripts/blink-patch.py` SIFT-aligns
each to its frame and cuts feathered eye ovals (boxes chosen by hand from a grid) → `public/doc/2026-11-04-urmila/blink/*.png`.
Frames: r03, k04, k05, r04, k08, r01, r05, k22, r06, r07, k25 (2 tries: 1st moved her head), r08, r10 = 14 generations.
Brows / mouth corners move on the mesh (`faces` in Full.tsx); k25 eyes OPEN on "Urmila jaagi".
