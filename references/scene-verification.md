# Scene verification checklist (every scene, actor and prop)

Use this checklist when you build or change a scene, a room, an actor's keys or a prop. Then check every item
against **stills**, before you say a scene is done. It grew from the user's EP05 review (2026-12-12), and each
rule names the mistake it prevents. `3d-qa-checklist.md` covers the 3D engine itself: layering, the void,
vehicles. This file covers what a viewer notices: whether a moment makes sense, and whether it looks real.

**How to verify:** run `bash remotion/scripts/sheet.sh <episode> <outDir> 0.4 scene@anchor ...`. Take one still
at each scene's **key moments**, not just its first frame:
- the action word,
- the moment just after it,
- each camera cut,
- the scene's end.

Read every still against the list below. A scene with any "no" goes back to the code, then to new stills.

---

## 0. THE MUST RULE: is it physically possible, and is it how the real world shows it?

The user (2026-12-12): "whenever you are creating anything make sure whether it is realistically possible and
it is how the real world portrays it, this is a must rule". For every object, body and moment, ask:

- **Could a camera film this in a real street, room or station?** A train's wheels are hidden by the platform
  from the platform side. A train stands ON its rails, between them, never beside them or on the path. A
  person who lands in a stranger's flat gets up and leaves. They don't stand, then sit down on the floor.
- **Does it move as the real thing moves?** A kick has a wind-up, a strike and a follow-through. A ball rolls
  (it spins with its travel, not with the clock), hits, bounces back and is kicked again. A runner faces where
  he runs.
- **What is hidden in reality must be hidden here:** what is behind a platform, a wall, a car or a body. That
  includes the part of a body that has already passed INTO a wall.
- **The one impossible thing is the story's premise** (phasing through solids). Everything else around it
  behaves normally, and the impossible thing has its own rule: a cut at the surface, with a ripple.

## A. Does the moment make sense? (story)

1. **The picture shows what the line says, at that word.** "Your hand goes through the mug": the hand is IN
   the mug, then out the far side, and the mug ghosts (`mugGhost`). It is not just near it. "Off. Off. Then
   GONE": the ball, the kid and the wall are all in one frame.
2. **No unexplained jump of place or look.** Stay in the world the scene is in. EP05's tear first cut to the
   painted Rift look: "it doesn't make any sense, keep it in the original street". The tear now opens IN the 3D
   avenue (`WorldRift` in `avenue.tsx`).
3. **Enemies arrive from somewhere.** A creature comes OUT of the portal: it shows inside first, then its clip
   grows past the tear's outline as it pushes through (`wardenIn` / `wardenOut`). It never fades in on the
   street from nothing.
4. **A thing named in the narration is on screen.** "Dragging his whole life in one suitcase": Theo pulls the
   suitcase, with his hand on its handle (`hold ... linear`). The suitcase must not be missing, or parked a
   metre away.
5. **Sound matches the picture and never talks over a line.** The phone rings until Pip answers. The ring is cut
   at the answer (`sfx.until`), and the screen switches to the live call (`answer`). The insert's timer runs.
   Check every sfx's length against the next line's start.
6. **Montage slices each show one clear, finished beat.** A teaser slice starts about 1 s before the action
   word and ends after it, such as `tiptoe_street@L2:lamppost-1.2`. A slice from a line's first frame often
   shows nothing, like "a car and a kid's back".
7. **Characters act through long lines.** A character must not hold one pose for 8 lines. Key a new pose or
   expression on the words, for example: stand, shrug, point at the wall, knock, reach, hold head, shock,
   brace (`rule_explain`).

## B. Actors: facing, leaning, lying, holding

8. **Runners face where they run.** `actor3d` turns walking and running actors toward their travel direction
   automatically (above 25 units/s). Still, key a matching yaw so the stopped pose faces the right way.
   Check: is the nose pointing along the motion?
9. **The sign of `tilt`:** positive = lean BACK (away from the facing direction); negative = fall FORWARD.
   Leaning on a wall in front of you uses a negative tilt, with the hand on the wall (`hold`). A fall
   through it is a bigger negative tilt.
10. **A tilt key needs a partner key.** A track with ONE `tilt` key holds that value for the WHOLE scene. In
    EP05, Pip lay flat through his whole run, and Theo leaned from the first frame. Always key `tilt: 0` on an
    earlier key (where the lean starts) when you add a tilt later. The same applies to x/z: a mover needs its
    start position keyed at the start of the move, not only at 0, or it drifts from 0.
11. **Lying down = pose `relaxed` / `stand` + `tilt: 90` + `bedY`** (about 24 on a floor or road, 62 on a bed).
    Never use pose `lie` with tilt: that rotates twice, and the body deforms and shrinks.
12. **Show a lying body side-on.** Seen end-on from the feet or head, its legs read as "in the air". Put the
    camera perpendicular to the body's length.
13. **Hands on held things.** Every held prop has hands ON it:
    - `grip { f, w, y }` puts both hands at the prop's edges, ahead of the body.
    - `hold { at, to, from, until, linear }` puts one hand on a world point.
    - Key the prop and the hand with the **same ease** and the same key times. A prop keyed `ease: "linear"`
      needs `hold.linear: true`.
    - Put the hands slightly IN FRONT of the prop's plane (toward the camera), or the prop hides them.
    - Theo's suitcase: `suitAt(x, z, yaw)` places it in front of his grip.
14. **Accessories turn with the head.** Glasses, masks and visors fade with the face when the head turns away.
    (`StickFigure`: glasses are drawn inside `faceOp`). Check every back view for glasses on the back of a head.
15. **Legs and feet are on the floor.** No foot under the platform or in the train. No one standing off the
    platform edge. Check for an actor's feet at a different height from the floor there.
16. **No one hides the key action.** For each action beat, check that nothing sits between the camera and the
    actor: parked cars, lampposts, the bus. Do the same for every camera. (EP05: a blue car hid the kid, then
    hid Theo. A lamppost beside the lens filled the left third.) Lampposts stand at x ±650, every 1600 from z 0.
    Keep the camera at least 3 m clear of them.
17. **Never show a character's back on their own line.** On a character's key line, the camera sees the
    face: from the side or the front.

7a. **Show the action, not just its result.** A kick shows the leg, not just a ball that moves. Use poses
    `kickBack` then `kick`, about 0.2 s apart, with the key's `blend` at 0.12–0.15 (the default 0.5 s blend
    is a sit-down: too slow for a strike). Show every repeat of a repeated action ("Off. Off.").
7b. **Phasing is a CUT at the surface, never a fall-and-fade.** An actor's `phase: { p, n, from, until }`
    hides whatever is past the plane: head first, then shoulders, then legs. A bright seam runs along the cut.
    The surface ripples (`PhaseRipple`: avenue `wallPhase` / `ballRing` / `bikeRing`, apartment
    `wallPhase` / `mugPhase`). Balls are cut the same way (`phaseClip`). Coming OUT of a wall is the same
    plane with the normal pointing into the room. Remove any white flash or 2D ripple that hides the passage.
7b2. **Fit the phase effect to the object's shape.** A flat `PhaseRipple` disc only suits a broad surface
    such as a wall, a floor or a mug's side. Lay it on that surface. On a thin object (a post, a pole, a
    railing, a leg), a disc floats in the air and seems to face the wrong way. There, the OBJECT reacts instead:
    the struck section glows, 3D rings run up and down it, and sparks spray along the line of travel. See the
    avenue `bikeRing` for the lamppost. Give the effect a depth `bias` so it draws over the body passing
    through.
7b3. **Ridden things are real machines, worked by the rider.** A bicycle has round spoked wheels that turn
    with distance, a diamond frame, a saddle, bars and turning cranks. The rider sits on the saddle, holds the
    bars, and PEDALS (`pedalA` / `pedalB` alternating about every 0.35 s).
7c. **The behaviour after the event has to be believable.** After landing in a stranger's living room: an
    awkward look, get up, go for the door.

## C. Props: real, detailed, readable at the shot's size

18. **Every prop is modelled, not a box.** In `stage3d/rooms/props.tsx`, build props with `solid` (back-face
    culled and sorted), `cylinder`, `plane` (a decal on any plane) and prisms:
    - a car with a cabin, glass, arches, round wheels with hubs, lights and plates;
    - a lamppost with a cast base, a tapered column (r 18 → 11, not a 7px line) and an arm and lantern;
    - a football with panels;
    - keys with a fob, a ring, and teeth on the blade;
    - a suitcase with wheels and a telescopic handle;
    - a bus and a train with windows, doors, livery and bogies.
    Before the camera goes close, ask: would a viewer name this object from this frame?
19. **Text fits inside its paper.** Lay printed text ON the surface with `plane(...)` and `textLength` +
    `lengthAdjust`, sized to the paper. Keep magnets, clips and hands off the text.
20. **Real sizes (200 = 1 m).**
    - Train: 3.9 m from the rails to the roof (y -132..640), 2.8 m wide.
    - Car: about 4.2 m long and 1.5 m tall.
    - Lamppost: 5 m.
    - Bus: 12 m.
    - Door: 2.1 m.
    - Mug: 9 cm tall.
    Compare each one to a standing adult (about 1.75 m).
21. **Decals on a long face draw over it.** A centroid sort puts a far window behind its own 20 m side panel.
    Inside one `solid`, give side decals a `lift` larger than the part is long (the train's decals use
    5000+).
21a. **Ground-level surfaces hide what's below them.** A platform deck or a kerb is an ITEM (it sorts), not
    `under`. As underlay it can't hide a train's underframe and wheels, so the train seems to stand on the
    platform.
21b2. **Hands stay on what they hold in EVERY frame.** Check a held prop (a handle, a pole, a wall) at the start,
    middle and end of the move, especially while the actor leans or is dragged. If the hands float off it, the
    shot fails.
21b2a. **…and within reach.** Pip's and an adult's arm reaches 110 from the shoulder (55 cm). Holding something
    farther away leaves the hand hanging short of it. Step the actor closer, lean them in, or move the prop.
    The preflight 3D scan now fails on any `hold` or `grip` out of reach (lesson 144).
21b2b. **The action happens on its word.** "Your hand goes straight THROUGH the mug": the hand crosses the mug
    during "through", not over the next seven seconds. Key the move to the word with `hold.keys` waypoints
    (rest, move, rest), and show a reverse pass if the next line repeats it (lesson 143).
21b2c. **A moving prop someone holds is held by its grab point.** Give the prop an anchor in its room and use
    `grip: { anchor, w }` / `hold: { anchor }`, never a grip in front of the body plus a matching set of
    keys: actor and set keys ease differently, and the hands drift off mid-move (lesson 145).
21b2d. **Whatever pulls goes first.** A case dragging someone is ahead of them and moves before their feet do. They
    lean back against it with straight arms, and their feet skid rather than walk (lesson 145).
21b3. **The subject the line names must be the clearest thing in frame.** A foreground head or shoulder that
    covers it fails, whatever the shot is called.
21c. **People never share a spot.** Two walkers on the same pavement need lanes about a metre apart
    (200 units = 1 m), or they walk through each other where their paths meet. Check where every pair is at the
    scene's END as well as at the start. A runner goes down a clear lane (between lampposts and trees, up the
    middle of a platform, away from canopy columns), never through street furniture.
21d. **Frame the subject inside the safe area.** Captions fill the bottom fifth. A figure on the floor must sit
    above them: aim the camera low (target y near the floor) rather than tilting the whole shot down onto them.
21b. **Nothing in the lens's path.** Trees and lampposts on a pavement stand in front of the camera more
    often than not. Check the line from the lens to the action, and move the camera or the tree. Trunks are
    tapered cylinders (r 20 → 12), never 12px lines.
21e. **A title board has one axis.** A logo, a split background and a wordmark that belong together share one line
    (EP05's reveal: the seam, the logo's split and the "&" all on x 960). Words next to each other get measured
    gaps (anchor end/start either side of the joint), never overlapping anchors. Labels and names stay above the
    caption band (y 880 on 1080). An old title fades out before the new one fades in, in the same place (lesson 149).
    Dark letters (a button, a light card) are a plain `<text>`, never `Txt`: its ink outline fills them in (lesson 150).
22. **A prop's surface faces the right way.** A `plane`'s front is `u × v`. For a wall facing +x use
    u = [0, 0, 1], v = [0, -1, 0]. Check it from the camera side.

## D. Effects and portals

23. **What you see through a tear takes the tear's own shape.** Clip glimpses, eyes and creatures to the
    portal polygon (`riftPolyPts`), never an ellipse inside it.
24. **Don't add clock hands to a moon.** A moon "stuck at three" is a plain moon. Hands make it read as a clock.
25. **Not too dark.** A storm sky keeps the street readable (`dusk` ≤ 0.5). Check that faces and props are
    still clear in every dark shot.
26. **Scale painted art with the thing it fills.** An image inside a scaled portal must scale with it
    (`RiftPortal` scales the vista by `scale`). If not, an empty wedge shows.
27. **Glow filters colour the copy, not the source.** In `feMerge`, merge the RECOLOURED result
    (`result="gold"`), not `SourceGraphic`, or the "gold" ghost renders white.

## E. Hand-made clips

28. **A scene can take a hand-made clip.** Put `public/episodes/<episode>/clips/<scene>.mp4` in place (made in
    another tool), and it replaces that scene's picture. The scene's voice, music, sfx and captions still play
    over it (`Scene.tsx`; the clip itself is muted). Match the clip's length to the scene's timing, or it ends
    early or is cut. EP05's Flint scenes are being made this way.

## F. Before saying "done"

- [ ] Stills at every scene's key moments, read against sections A–D.
- [ ] `npx tsc --noEmit -p .` is clean, and `node scripts/check-anchors.mjs <episode>` shows 0 bad.
- [ ] `npm run preflight -- <episode> --story` PASSES.
- [ ] Any new lesson is added here and to `lessons-learned.md`.
