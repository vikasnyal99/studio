# Character bible — <NAME>

Lives in `prompts/characters/<name>.md` (same file the prompt tool reads). Keep the existing
`## CHARACTER DNA` block format; this template adds what animation needs. Reuse across videos.

## Who
- Name, role, age, where from, era. Historical facts with source; everything else `(design choice)`.
- Personality in 3 words, and how it shows in the body (posture, walk, hand habits):
- Silhouette idea (what makes them readable as a tiny shape: turban, crown, spear, belly, beard):

## CHARACTER DNA (paste unchanged into every prompt)
```
CHARACTER — <NAME>: face shape, skin tone, eyes, brows, hair/beard, build, height vs others,
costume pieces in order (head → feet), colours with hex, jewellery, weapon, one unique mark.
```

## Sheets to make (in this order; each approved before the next)
1. **Turnaround**: front, 3/4, side, back on one baseline, plain #BDB8AE background, nothing cropped.
2. **Expressions** (head only, 3/4 view): neutral, talking, angry, shocked, sad, smug, laughing, thinking.
3. **Mouth set for lip sync** (3/4 head, same size): Rhubarb shapes
   A (closed M/B/P), B (slightly open, most consonants), C (open, E), D (wide open, A),
   E (rounded, O), F (puckered, U/W), G (teeth on lip, F/V), H (tongue up, L), X (rest).
4. **Eyes set**: open, half, closed (blink), look left, look right, angry, wide.
5. **Parts sheet (for the puppet rig)**, 3/4 view facing right, every part separate with a small gap and
   overlapping ends so joints hide when rotated: head (no mouth/eyes painted), torso, pelvis,
   upper arm L/R, forearm L/R, hand poses (open, fist, point, hold-weapon), thigh L/R, shin L/R, foot L/R,
   hair/turban/cloth pieces that sway, weapon. Mirror for facing left in code, not in art.
6. **Action poses** the script needs (side view for fights: hero faces right, opponent left).

## Rig notes (filled after the parts sheet is cut)
| Part | File in public/ | Pivot (x%, y%) | Parent | Rotation range |
|---|---|---|---|---|

## Motion personality
- Idle: breathing amount, blink every ~3–5 s, weight shift.
- Walk: heavy / proud / sneaky, cycle length in frames.
- Talk: head bob amount, hand gestures used while talking.
