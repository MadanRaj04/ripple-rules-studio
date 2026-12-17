# 3D stage QA: every issue found so far, and how each is kept from coming back

EP03 ("What If Nobody Ever Needed Sleep?") was the first episode built on the `stage3d` engine. The user's review
of its first full render, and my recheck after fixing it, found the faults below. Every one now has a **rule** for
building new scenes and a **guard**: an automatic check (`npm run preflight -- <episode>`) or a named item in the
stills check at the end of this file. Read this before building or changing any 3D room, prop, vehicle or shot.

Short history: lessons 62–81 in `lessons-learned.md`; engine notes in `HANDOFF.md`.

---

## 1. Before every render (non-negotiable)

1. `npm run preflight -- <episode>` (in `remotion/`) must print PASS for all four checks:
   - typecheck;
   - anchors and key order (`check-anchors.mjs`);
   - motion audit (`motion-audit.mjs`);
   - 3D layering scan (`sort-debug.mjs --scan`, every 0.25 s of every stage3d scene).
2. The stills check (section 4) of every changed shot, and **every frame-by-frame strip of vehicles, doorways and
   anyone sitting or boarding**.
   Then the **whole-episode sheet** (every scene at `@0.2`, `@L<n>+0.9` and `@end-0.1`, in batches of about 30
   with `scripts/sheet.sh`), even after a small fix. Look for people sharing a spot, anything in the lens, and
   subjects under the captions (lesson 132).
3. `git diff remotion/src/engine`: no stray Studio edits. A `style={{ translate: ... }}` on a scene wrapper
   comes from a drag in Studio's preview and shifts every scene (lesson 148).
4. Send the user a contact sheet. Render only when the user asks.

A render from Studio skips npm, so run the preflight yourself before telling the user an episode is ready to render.

---

## 2. The issue log

**Who found it:** U = the user (watching a render), M = me (recheck).
**Guard:** P = preflight catches it automatically, S = stills checklist item (section 4), B = a build rule only.

### Layering (the painter's sort)

| # | Issue | Found | Cause | Fix | Rule for new work | Guard |
|---|---|---|---|---|---|---|
| 1 | Desk and laptop jumping up and down; books flickering in the bookcase | U | Things resting on or in other things were separate items with overlapping boxes | One custom item that draws its parts in camera order (`drawOne`) | A thing and what sits on or in it is ONE item (or touching boxes, never overlapping) | P, S6 |
| 2 | People not sitting on the side benches; bus seats glitching over passengers | U | A sitter's box always overlaps their seat; the sort fell back to distance and swapped | `seat: "base"` (cushion always under) / `seat: [normal]` (backrest in front only from behind) | Every seat part carries `seat` | P, S5 |
| 3 | Pip not hopping onto the tram correctly; Pip vanished on the step | U | One wall item the length of the tram straddled the person in the doorway; a passenger, the wall and Pip made a cycle | Sides split into panels between doors plus lintels | Vehicle and building walls with doorways are split at the doors | P, S7 |
| 4 | **The tram lost its whole side** (after my first fix) | U | I fixed #3 with `bias: -4000` on the wall: it then drew behind every seat | Bias removed; walls split instead (#3) | **Never fix layering with a big bias.** Split or merge items | P, S7 |
| 5 | A convoy bus lost its roof in the high shot | M | Two boxes apart on two axes with opposite answers: the sort took the widest gap and added a false edge, which closed a cycle (seat → building → bus floor → seat) | `frontOf`: disagreeing axes give no constraint | (engine) | P |
| 6 | Long pieces (lamp arms, kerbs) took part in every overlap test | M | A box crossing the camera plane had no screen outline, so it "overlapped everything": thousands of false edges | Boxes clipped at the near plane; pairs tested by projected outlines | (engine) | P |
| 7 | The desk top painted over the manager's laptop in the side shot | M | The seated manager's box goes through the desk; laptop → manager → desk leg → desk top made a cycle | `table: true` on the desk (top and legs one item): in front of the sitter only when between them and the camera | A table someone's knees go under is one `table` item | P |
| 8 | Chair stem and bench legs in cycles with sitters | M | Supports as separate items: stem under cushion, legs in front of stem, cushion under legs | Stem merged into the cushion item, post into the backrest, bench legs into the seat | Supports belong to what they support | P |
| 9 | Two buildings each "in front" of the other | M | Camera exactly on the seam plane: the test answered differently depending on argument order | The camera must be strictly on one side of a gap | (engine) | P |
| 10 | Bus wheels lost the sort to the bus body | M | Wheels as items of their own | Wheels drawn inside the side-wall item, only when that side faces the camera | Small parts of a vehicle side go in that side's item | P, S7 |
| 11 | Mower's far wheels drew over the engine | M | Parts in a fixed order | Mower is one custom item ordering its parts by camera side | Props with parts on both sides order them by camera | S6 |
| 12 | Tram row by the door caused a cycle (wall, passenger, Pip) | M | See #3 | Row left empty (kept), then walls split | Keep the aisle by a door clear of extras | P |

Totals: a scan of EP03 found ~47,000 broken pairs over 450 sampled moments before fixes 5–9. After them there were none, every 0.25 s.

### The world ends (the void)

| # | Issue | Found | Cause | Fix | Rule | Guard |
|---|---|---|---|---|---|---|
| 13 | The road gets cut off and the void shows | U | Roads and ground ended a few hundred metres out | Ground ±90000, roads −60000..70000, fog band (`fog {color, start, end, after}`) | Outdoor rooms always return `fog`; nothing ends inside a shot | S1 |
| 14 | Street border visible, vehicles beyond it | U | Same | Same; skyline drawn after the fog | Same | S1 |
| 15 | Fog turned high shots into an orange wall | M | `start` too near, fade too tall | street 15000/45000, terrace 9000/36000, bedroom view 6000/40000 | Check every high or wide shot after changing fog | S1 |
| 16 | Terrace houses were flat fronts with no interiors; the void showed behind | U | Facade-only buildings | Rooms behind windows (back, sides, floor, ceiling, curtains), door reveals, back walls and roofs, back rows of houses | Anything the camera can circle has a back; windows open onto rooms | S2 |
| 17 | The street showed through the bus front and back from inside; the tram front too | M | One-sided panels (culled from inside) | Inside faces on every vehicle wall | Every wall of an enterable thing has two faces | S7 |
| 18 | The bus cabin went black when the engine stopped | M | Unlit interior colour near-black, read as a hole | Dim grey (`#5C5852`) | Unlit interiors are dim, never black | S7 |
| 37 | The far buildings faced the wrong way: a wall of towers stood across the end of the street, facing the camera; out of the office windows (looking -x) the city stood side-on | U | The distant city was `cityBand`: flat cards scattered at random, all facing -z, drawn over the fog | Street: the two building rows run on past both ends (plain blocks past the shops) until the fog takes them, hazing with distance; no skyline across the road. `cityBand` rebuilt: solid blocks with roofs in rows along streets, fronts toward the viewer (`facing`), far rows under the fog band and near rows over it | Distant buildings are the same kind of blocks as the near ones, lining streets, facing the street they stand on; fog hides the end, it never ends at a wall | S1, S2 |

### Vehicles

| # | Issue | Found | Cause | Fix | Rule | Guard |
|---|---|---|---|---|---|---|
| 38 | The bus had no roof from inside (the sky showed through the windscreen shot) | U | The roof was a box with no bottom face, culled from below; I had added inside faces to the walls (#17) but not the roof | A ceiling face under the roof (with a strip light while the engine runs) | "Every wall has two faces" includes the roof and floor: check a shot from inside or through the windscreen | S7 |
| 19 | The bus/tram had no back | U | Rear never built | Rear wall with windows, band, lights, number board, and an inside face | Model all six sides of a vehicle | S7 |
| 20 | The white strip covered the door opening | U | The band ran the full length | Band cut at the doorways; glass only in windows | Trim, bands and glass stop at openings | S7 |
| 21 | Bus wheels sideways | U | Wheels were screen circles (always facing the camera) | Tread discs in the side plane, hub bolts turning with distance | Wheels turn along the axle; never billboards | S7 |
| 22 | People and buses passing through the bus stop and each other | U | Front/rear bounds too tight | Bounds cover bumpers and wheels | Bounds include every protruding part | P, S7 |
| 23 | Pip vanished walking down the tram aisle | M | A fixed window step left blank wall beside each door | Windows spaced evenly along every stretch of wall | Windows along the whole wall; check who walks past them | S7 |
| 24 | The tram floor drew wrong | M | Floor solid's min and max corners swapped | Corrected | Boxes are `[min], [max]` | S7 |

### People and staging

| # | Issue | Found | Cause | Fix | Rule | Guard |
|---|---|---|---|---|---|---|
| 25 | People walking through each other | U | Random speeds and x per walker: overtaking and head-on meets | File lines: two per lane (one per direction, ≥ 75 apart), one speed per line, spaced along it | Crowds use `crowd()`/`runners()`; never random per-person speed in one lane | S4 |
| 26 | Hero in bed was just a head | U | No body under the duvet | Duvet humps over legs and torso, arms on top (`sleeper: 1`) | People in bed show a body and arms | S3 |
| 27 | Neighbour not holding the mower; poor mower model | U | No grip; box model | Mower model; `grip {f, y, w}` puts both hands on the bar by IK | Anyone pushing or carrying something grips it | S3 |
| 28 | Manager's thighs through the desk | M | Desk 40 cm high | Desk top at 74 cm (148) | Real furniture heights (desk 74 cm, seat 43 cm, bench 53 cm) | S5 |
| 29 | Pip sat down, stood up and walked back to the tram door | M | The sit key's word (`It's+0.3`) landed BEFORE the walk key written above it (`hop+2.3`); keys play in time order | Keys reordered | Keys must run forward in time as written | **P** (check-anchors key order) |
| 30 | Pip's last knock overrode his stand pose on "face" | M (by the new check) | A 12th knock landed 0.07 s after "face" | 11 knocks | Same | P |

### Props and overlays

| # | Issue | Found | Cause | Fix | Rule | Guard |
|---|---|---|---|---|---|---|
| 31 | Alarm-clock digits clipping out, flat and shaking | U | A flat card with text past its edge | A box clock with feet; digits through `decal()` on its front face, inset | Text and screens on props are decals on a face | S6 |
| 32 | Office laptop model poor | U | A tilted box | Base, keyboard, trackpad, lid tilted with screen facing its user, logo on the back | Props get their real parts at real scale | S6 |
| 33 | Earth's continents wrong | U | Ellipses and random dots | Hand-simplified real coastlines, orthographic projection, rim folding, west-to-east spin | Maps and globes use real geography | S8 |

### Tooling

| # | Issue | Cause | Fix |
|---|---|---|---|
| 39 | The C: drive filled up and stills stopped rendering (ENOSPC) | Every `stills.mjs` / `filmstrip.mjs` / `storyboard.mjs` / `reel.mjs` run left its bundle (a full copy of the project with `public/`) in the temp folder: 188 of them | Each script now removes its bundle on exit |
| 34 | `filmstrip.mjs` failed on Windows | ':' from an anchor in the output path | File-safe output names |
| 35 | Layering faults were found only by eye, one still at a time | No tool | `sort-debug.mjs`: draw order, broken pairs and the cycle behind each; `--scan` for a whole episode |
| 36 | Key-order bugs invisible until watched | No check | `check-anchors.mjs` checks key order per value |

---

## 3. Build rules (summary)

- **Items:** one simple solid per item, OR one custom item that orders its own parts by camera (`drawOne`). Things
  resting on or in others share an item or have touching (not overlapping) boxes.
- **Supports** (legs, stems, posts) go in the item they hold up. Seats carry `seat`; tables someone's knees go
  under carry `table`.
- **No big `bias`.** If two things layer wrong, find the cycle (`sort-debug.mjs <ep> <scene>@<t>`) and split or merge items.
- **Walls with doorways** are split at the doors. Every wall of anything enterable has an inside face, and so
  do its roof (a ceiling) and floor.
- **Vehicles** have six sides, windows along every stretch of wall, glass only in windows, trim cut at openings,
  wheels along the axle (inside the side-wall item), and bounds that cover every protruding part.
- **The world never ends in shot:** long ground and roads plus `fog` in every outdoor room; buildings have
  backs, roofs and rooms behind their windows. **Far buildings are built like near ones** (solid blocks lining
  streets, facing the street they stand on), haze with distance and go under the fog; never a band of flat
  cards facing the camera.
- **Reuse models:** look in `asset-library.md` first; extend a shared model with an optional argument, never draw a second one.
- **Held things:** a phone's screen faces its holder, a pen's point is on the paper, hands are round, nothing changes hands on a cut
  (lessons 168, 169, 172). Hands on a table: `onTable`.
- **People:** crowds in file lines; sleepers show a body; anyone holding something grips it; real furniture heights.
- **Keys** are written in time order per value (preflight enforces it).

---

## 4. Stills check (after preflight passes)

Render stills of every shot (`frames.mjs` → `stills.mjs`, scale 0.25–0.33, grids of 12) and look for:

- **S1 Edges of the world:** no void, no hard edge to the road, ground or skyline in any wide, high or low shot;
  fog not a wall of colour. Down a street, the building rows run on and fade into the fog, or the road
  ends in a real T-junction closed by solid houses on a cross street (lesson 177, `avenue` with `tee: 1`). Never open
  sky between the rows, never flat towers standing across the road.
- **S1b Ends of shots:** look at the last frame of every moving shot too (`shots.mjs --ends`): nobody spins round before
  the cut, no post swings in beside the lens (lesson 178). After the render, `cut-sheet.mjs`: the last and the first frame at every cut
  (lesson 180).
- **S2 Buildings:** backs, roofs, rooms behind windows wherever the camera swings.
- **S3 People:** feet on floors, hips on seats, heads on collars, both arms visible, sleepers with bodies, grips
  on handles.
- **S3b Hands, at full size and zoomed in:** every phone, pen, handset, keyboard and cup: which hand, which way the screen faces, what is drawn over what,
  and does the point touch the paper. A contact sheet hides all of this.
- **S4 Crowds:** step through a moving crowd shot every 4–6 frames: nobody passes through anybody.
- **S5 Sitting:** every sitter on, not behind, their seat; legs not through tables.
- **S6 Props:** nothing floating, flickering or poking through; text on faces; real parts at real scale.
- **S7 Vehicles and doorways, frame by frame** (every 4–8 frames through boarding, alighting, passing, and
  inside shots): all sides present, no see-through walls or roof (look up: a ceiling from inside), wheels along the axle, people visible through door
  and windows as they move, nobody through bumpers or shelters.
- **S8 Overlays:** maps, globes and diagrams correct and readable.

Then send the contact sheet.
