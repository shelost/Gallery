# /sistine: design

Approved by Heewon, 2026-12-19 ("Yes to both": the design including the three-stop time control, and
downloading fresco photographs from Wikimedia Commons into the repo).

## Intent

A showpiece essay page at `/sistine`, in the vein of `/indo-european`. Two halves:

1. Every fresco in the Sistine Chapel, in the order it was painted, each with its own explanation.
2. A real 3D model of the chapel hall you can stand inside, built in Blender to the chapel's true
   proportions, with the real paintings on its walls and vault.

Depth and accuracy are favoured over speed.

## Goals

- Order by date painted:
  1. The 1481-82 wall cycles (Perugino, Botticelli, Ghirlandaio, Rosselli, Signorelli and workshops):
     Life of Moses (south wall), Life of Christ (north wall), the gallery of popes above.
  2. Michelangelo's ceiling, 1508-12, in the order he painted it: from the entrance (Noah) end toward
     the altar. Nine Genesis scenes, prophets and sibyls, corner pendentives, ancestors, ignudi.
  3. The Last Judgment, 1536-41.
  4. What was lost: Perugino's altar wall, the two repainted entrance-wall panels, the starry ceiling.
- Each entry: image, artist, date, where it is in the chapel, what it shows, how to read it, what is
  notable in its making or restoration.
- The 3D hall opens the page. Barrel vault with lunettes, spandrels and pendentives, twelve windows,
  the marble screen (transenna), the cantoria, the Cosmatesque floor.
- Interaction, after the kingdom repo's museum halls:
  - The visitor stays inside the building: the camera is held within the walls and under the vault.
  - Click a fresco: the rest dims, the panel is lit, the camera flies to its best standing point, and
    its entry shows alongside. Each article entry has a "show me in the chapel" button doing the same.
  - A time control with three stops: 1483 (wall cycles under Piermatteo d'Amelia's blue ceiling with
    gold stars, Perugino's altar wall), 1512 (Michelangelo's ceiling), 1541 (the Last Judgment).
  - Filter by artist and by cycle.
  - Labels in the 3D view are one or two words; explanation stays in the article.
- Record / reading / invention is stated in the Blender script and in a "how accurate is this" note on
  the page. The 1483 ceiling and Perugino's altar wall are reconstructions and are marked as such.
- Sources cited at the foot of the page.

## Non-goals

- Millimetre survey accuracy. No public laser scan exists; the model follows published measurements
  (40.9 m long, 13.4 m wide, 20.7 m high) and plans.
- The chapel's exterior, the tapestries, the papal furnishings.
- Kingdom's stylised sizes and exhibits. Only its interaction and build method are borrowed.

## Approaches

1. **Blender script -> GLB kit + fresco textures, loaded with three.js (chosen).** A headless Blender
   script builds the architecture; fresco photographs are mapped onto named surfaces. Rerunnable, small
   geometry, and the same way kingdom builds its halls.
2. Model entirely in three.js code. No Blender; Heewon asked for Blender.
3. A photographic 360 panorama. Looks real at once but is not a model: no time control, no true
   geometry, and no free panorama of sufficient quality.

## How (builder's calls)

- `scripts/blender/sistine.py` builds `static/sistine/chapel.glb`, run with Blender 5.3 headless.
- `scripts/sistine/fetch.mjs` downloads source photographs from Wikimedia Commons (public-domain works,
  faithful reproductions) and writes optimised WebP copies to `static/sistine/frescoes/` with sharp.
  Source originals are not committed.
- `src/lib/sistine/` holds the fresco data (one record per fresco: id, title, artist, date, cycle,
  position, text, image, credit) and the 3D component (plain three.js, as in kingdom, lazy-loaded).
- `src/routes/sistine/+page.svelte` is the page.
- No new dependencies: three and sharp are already in the repo.
