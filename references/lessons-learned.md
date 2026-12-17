# Lessons learned (every correction so far; never repeat them)

Each item below is something the user caught, or a mistake made while building the channel. They are grouped
by area. Before calling any scene, voice or render done, check the work against this list and against the
"Staging checklist" in `style-guide.md`. When the user reports a new problem:
1. find the cause in the engine, not just the scene;
2. fix it everywhere;
3. add it here.

## How the user works

- **Test with stills, filmstrips or short reels; never a full render** until the user asks for the final render.
  - `scripts/stills.mjs`: single frames.
  - `scripts/filmstrip.mjs`: a run of frames from one moment.
  - `scripts/reel.mjs`: short clips with sound.
  - `scripts/storyboard.mjs`: every scene.
- **Actions land on the spoken word.** Key them to word anchors (`"L2:phone"`), never raw seconds.
- **The user reviews and reports with timestamps or screenshots.** Before saying something is fixed:
  1. find the engine-level cause;
  2. fix every instance;
  3. run `scripts/motion-audit.mjs`;
  4. look at stills of every changed beat;
  5. say plainly what was verified and how.
- **When the user sends a reference image or video, match it.** Their reference beats your idea of the fix.
- **Learn techniques from reference videos; never copy their look, characters or assets.**
- **Once an episode is uploaded it is never re-rendered.** Fix the engine and the scene for the future, test
  with stills, and record the lesson.
- **The user wants it easy and robust.** When a quick patch fails twice, step back and fix the system. Examples:
  - the 2D billboard sitting became a 3D rig;
  - the per-frame depth sort became fixed layer rules.

## Story and script (EP03 story review, 2026-12-05)

1. **Audience is teens and adults, not kids.** The v1 school exam read too young; use adult stakes (a job
   interview, a boss, a best friend).
2. **Length is at least 7 minutes; 8–10 is the target.** v1 estimated ~6:50, too short. Aim each draft's
   estimate at 7:30 or more (words ÷ 2.5 ≈ seconds) so the real voice-over clears 7:00.
3. **Every choice serves retention.** The user is happy with any topic, twist or ending that hooks viewers
   and holds them. When proposing something unfamiliar (like the Day 6 escalation), explain in one line how it
   keeps viewers watching.
4. **Story first:** a script is approved in `stories/<ep-id>/` before anything is built.
5. **Don't apply a Reels template mechanically to long form** (EP03 v2 review). v2 chained 13 thirty-second
   loops, and the formula became audible. Long form uses 5–7 scene loops of 60–90 s; gags are beats inside
   scenes.
6. **Don't read the Big Question aloud.** v2 asked 14 questions out loud. Keep 3–4 spoken questions in a
   story; imply the rest with a tension or a cliffhanger detail.
7. **Tag honestly.** `[STAKES]` needs a character, something to lose and a clock (perks and observations are
   setup). A `[HEAD FAKE]` must pass the guess test: never ask "A or B?" before revealing B, and never use
   clichés like "what could possibly go wrong?".
8. **Loops must domino.** Each re-hook is caused by the previous head fake. "Meanwhile" between loops means the
   chain broke.
9. **Loop 0 must not spoil later twists.** v2's cold open gave away the fight and the race to bed.
10. **Story logic:** no message from nowhere (v2's phone alert); keep a continuity ledger (v2 blacked out the
    city, then showed green traffic lights); let "you" make the kind choice at the climax.
11. **Check the clock and the map inside scenes, not just day by day** (EP03 v3 review): a tram running before
    the office closed, and a friend on foot 3 km away with two minutes left. Write scene times into the ledger.
12. **Callbacks must not contradict earlier jokes or the rule.** "Caffeine explains the coffee queue" broke the
    Day 2 joke that nobody feels tired.
13. **Don't hardcode one ending into the skill.** Vary the twist type (mutual loyalty, ironic reversal, quiet
    realisation, a cost paid) so every episode doesn't end the same way.

## Motion and acting (EP02 reviews)

1. **No teleporting or snapping.** Grabs pull the body in at a believable speed and release gently. Grips start
   at their key. Pose springs are soft and slower for bigger moves. Changes of motion style cross-fade, and
   changing direction is a turn, not a flip.
2. **Nobody walks or runs in zero gravity.** People push off, coast, pull hand over hand, or get hauled.
3. **No sitting in mid-air.**
   - Floating people tuck (`crouchFloat`).
   - When gravity returns: fall, flare the limbs, land in a crouch (`landCrouch`), then sit.
4. **Hand-offs:** a passed object is caught, held and pushed on. A moving arm never chases it.
5. **Hands never hide behind the head** (it read as armless). Raised arms fan clear of it, and gripping hands
   draw in front of it.
6. **The world obeys the rule.** With gravity off, birds don't fly in flocks; they tumble and flap in place.
7. **Proportions:** adults are about 4 heads tall, kids about 3.2. Actors are scaled per set.
8. **Mid-air flailing is a readable 0.8 s paddle,** not a 0.4 s blur.

## Immersion and staging

1. **Nothing sticks to the screen.** Dust, leaves and debris live in the world on a parallax layer.
   - No blurred lens droplets or bokeh outdoors; bokeh is for insert shots only.
   - The film grain is re-seeded every frame.
2. **The camera never shows past a set's edge.** Past the edge it showed a grey band and mirrored ground.
   `keepInSet` clamps the camera; a scene may add `headroom` for a climb into open sky.
3. **Rooms need real walls.** Pale cabinets on a pale wall read as "no walls". Give a warm wall colour,
   shaded side walls, a ceiling, skirting and wall details.
4. **No duplicate props.** A set's own fridge plus an animated fridge prop showed two fridges; hide the set's
   copy with `setProps`.
5. **Wall contacts touch real walls.** Push-offs and bonks hit the set's side walls, not empty air.
6. **Callout labels follow moving things** (`prop`/`actor` on the callout) and point at what the line names.
7. **Floor shadows never paint over props in front.** Shadows get their own pass before each layer's props.
8. **Sitting needs a seat.** A tucked pose on bare floor reads as squatting.
9. **Sitters face the way the seat faces.** A front-view bench needs front-facing sitters; sitting side-on
   on it broke the 2.5D look.
10. **Stage the action where the narration puts it.** "Drifting up the side of your building" happens beside a
    building with countable floors, with the floors passing on the words, not mid-street.
11. **Falling water, rain and debris are fast:** under a second across the frame, with streaks and a splash.
    A slow drift reads as floating.
12. **Every SVG `<defs>` id carries `useUid()`.** Studio premounts neighbouring scenes; duplicate ids made walls
    and tiles vanish.
13. **No purple people, props or skies.** Natural per-environment palettes; brand colours for UI only.
14. **Props are physically attached.** Plant leaves floated above the pot with no stems. Leaves grow out of
    the soil on stems, and nothing hovers above its base.

## 2.5D / 3D stage (pilot rounds, 2026-12-05)

The user wants true 2.5D: perspective rooms shot from several angles (wide, tilted 3/4, close-up with depth
of field), fly-in zooms, and characters that live in the space. These were the rounds of feedback, in order:

1. **Sitters floated in front of the sofa with tiny, deformed legs.**
   - Cause: a flat cut-out was placed at feet depth, so the thighs pointing at the lens vanished.
   - Fix: pose the joints in 3D with the hip on the cushion and the feet flat on the floor.
2. **Theo's thighs read as sideways bars, tucked under his hoodie ("legs pushed back").**
   - Cause: the knees were spread too wide, and the legs were drawn behind the torso.
   - Fix: seated legs are drawn over the hem, knees just wider than the shoulders, and a foreshortened thigh
     is cheated to at least 60% of its length on screen.
3. **The user sent a reference frame.** Wanted:
   - the body turns with the yaw (a 3/4 view shows the side of the torso);
   - both arms visible;
   - hands resting on the knees;
   - sitters turned about 45° toward each other.

   Fix: `actor3d` became a 3D rig. The torso is a box with width and depth, shoulders and hips sit at the
   body's edges, and 3D IK places the arms. StickFigure draws only the head.
4. **Layering glitches.**
   - Heads floated above the collar.
   - Hands and legs flickered in front of and behind the body (each part was re-sorted by depth every frame).
   - A mug sank behind the table and the table legs showed through the top (one sort point for a
     multi-box item).

   Fix:
   - the body uses a fixed layer order chosen from which way it faces the lens;
   - heads drop onto the collar;
   - the stage sorts items by 3D bounding-box separation;
   - every item is one simple solid (table top, each leg, each mug, sofa seat and back).
5. **Check stills from every shot and during camera moves,** not one angle.

### EP03 staging in `stage3d` rooms (my own still checks, 2026-12-05)

6. **A camera inside the window mullions** showed the frame bars across the shot. Put the camera clearly
   outside the glass (or clearly inside), never in the wall.
7. **Anything outside the room must be drawn in `under`, before the shell.** The mowing neighbour was an
   item and got sorted over the wall.
8. **A person lying in bed.** From the side the head reads as a sideways face, and a duvet box hides the face
   while the stick body pokes through. Shoot from the foot of the bed or overhead; tilt the actor (`tilt`),
   rest it on the mattress (`bedY`), draw only the head (`headOnly`) and turn the duvet down below the chin.
9. **A head seen from behind showed a face.** StickFigure takes `away` (0 facing, 1 back of the head); the
   rig passes it from the body's facing.
10. **Close-ups at fov 30–34 from ~400 px cut off the top of the head.** For a face close-up in the office use
    fov 45–50 from ~400 px, and keep headroom. An over-the-shoulder shot needs fov ~42–46 or the person
    facing you becomes a face-fill.
11. **Overlays sit over the room.** A centred big word covered Pip in a high wide shot: move it (`y: 250`)
    or reframe. On 2D void scenes, keep Pip clear of the centre text (x ≈ 1600).
12. **Overlays were sized for EP02's short values.** "8 HOURS" → "CANCELLED" wrapped and spilled off the
    rule card (it now stacks long values), and a 25-character title line was clipped (split it: kicker
    "What if nobody ever", line "Needed sleep?"). Check every overlay with this episode's real text.
13. **The motion audit only covers 2D actors.** 3D actors are not audited yet: check them with stills and
    filmstrips.
14. **The manager wasn't sitting on her chair** (user, 2026-12-05): the seat drew over her lap. Cause: the desk's
    modesty panel was apart from the seat on two axes (below it, and nearer the lens), the sort took the first
    axis, and that wrong pair order dragged the seat after the sitter. Fix in `stage.tsx` `frontOf`: decide by
    the axis with the widest gap. After a sort change, re-check every 3D shot, pilot included.

### EP03 Chapter 3: the street room (my own still checks, 2026-12-05)

15. **Build outdoor sets at real scale: 200 units = 1 m** (an adult is ~356 tall). The first street had shop
    windows shorter than a person, 2.6 m lamps and a toy-sized bus. Size shopfronts (~2.5 m glass, ~2.8 m storey),
    lamps (6.5 m), doors and vehicles against a person before dressing anything.
16. **Camera pitch: positive looks DOWN, negative looks UP.** I aimed the streetlight, sky-tilt, robin and
    big-screen shots with positive pitch and got the pavement. Shots of anything above head height use
    negative pitch.
17. **Affine SVG transforms can't do perspective.** A wide decal (shop sign, big screen, bus side) drifted off
    its face and broke letters. `decal()` in `street.tsx` splits it into ~50-unit strips, each with its own
    affine and clip path.
18. **Items behind the camera broke the depth sort.** An item that straddles the lens has no screen rectangle,
    "overlapped" everything and chained sort cycles (the florist's side wall drew over the gym window).
    `orderItems` now drops items wholly behind the camera before sorting.
19. **Light pools as flat ellipses read as dark blotches** on a night road. Use radial-gradient fills with a
    screen blend.
20. **Walkers must match the walk cycle.** The rig covers ~270–290 units/s; key crowd walkers at 250–290 with
    linear motion, or their feet slide.
21. **Close-ups in a set with an open front see out of the set.** The bedroom close-up on the cat showed the
    void beyond the shell: aim so the open side stays behind the camera. Keep headroom too: a cat with a
    dream bubble needed fov 62, not 50, and a clock cut at the frame edge ("8:0") looks like a mistake: show
    it whole or not at all.
22. **Nothing near the lens in front of the subject.** A kerb-side walker lane blocked the queue close-up (lane
    removed); the steering wheel drawn as a line crossed Theo's face (now a low ellipse).
23. **Overlays vs the subject, again.** "1 FREE HOUR" sat on Pip's head and Pip fell below the frame in a low
    shot: check every overlay against the shot it lands on.
24. **A reply on the last word needs a hold.** "Fine." landed 0.3 s before the chapter iris took it. Give the
    scene `hold` (1.2 s) so the beat reads.
25. **A dusk sky built from dark blues read as purple.** The glow sky is warm orange-brown
    (`#6A3A24 → #A9582E → #E8904E`).

### EP03 Part 3: tram, doorstep, lost (my own still checks, 2026-12-05)

26. **Never block two people on the camera's line.** Pip stood on the pavement straight in front of Theo's door,
    so every camera on the road saw one behind the other (wide, over-the-shoulder, two-shot, reverse). Put
    them at an angle to each other and the road, and shoot a two-shot from beside their axis.
27. **Numeric keys ease across the whole gap.** Theo's yaw was set as he opened the door and next when he turned
    to slam it 23 s later: he slowly turned his back on Pip all through the row (the two-shot showed the back of
    his head). Pip turned 30° in a tram seat and walked sideways to the corner. Add a hold key before each turn.
28. **Camera and props on its path.** A streetlight in front of Theo's door sliced Pip in four shots; the dolly
    zoom pulled back through a lamp post 25 cm from the lens (a grey slab across the frame); a stopped tram
    filled the lens of a camera beside its track. Keep street furniture off the marks and check what lies on
    and beside a moving camera's path.
29. **Walkers past the lens.** Tram riders walked their route right past the close-up camera (a giant head) and
    stopped 50 cm from the last shot's lens. Check every walker's path and end mark against each camera.
30. **Time the walks.** Riders sent round the far end of a 22 m tram needed 11 s and were still walking when
    everyone should "stop and look up". Distance / 270-290 a second, per leg.
31. **A camera inside a vehicle rides it.** Camera keys with `ride: "tramZ"`; inside, shoot from the empty door
    bay, not from a seat (the first try sat on the row in front). Seated passengers need the vehicle's floor:
    the tram's low floor (6 cm) lets everyone keep ground 0.
32. **A narrow lens on small text cuts it.** The departure board at fov 28 lost "9:00" off the edge: frame the
    board with room (fov 40-44).
33. **One box round a streetlight reaches over the road** and tangles with anything driving under the arm: the
    pole and the arm are separate items now.
34. **3D scenes were silent.** Their set is `void`, which has no ambience bed; the bed now comes from the room,
    and `ambienceOut` lets the city fall quiet on a word.
35. **"L1:hop-4" does not parse.** Write whole-number offsets with a decimal ("L1:hop-4.0").
36. **The blackout wave reads best from behind a moving vehicle:** keep the lit part of the street in frame; a
    wide that looks past the near buildings only shows the dark half.

### EP03 Part 4: the science diagrams (my own still checks, 2026-12-05)

37. **A science part is one full-frame diagram with named beats.** `{ type: "diagram", name, beats }`: each
    beat is a word anchor ("L5:fluid"), resolved to seconds and passed to the component, so every step lands
    on its word and the phases cross-fade on line starts (`l4`, `l7`…). Keep the beats in the episode file,
    not hard-coded seconds in the component, so a re-voice moves them. The anchor checker now walks `beats`.
38. **Two figures facing each other with arms forward read as a handshake.** A row of alternating "shout"
    figures looked friendly. Group arguers in pairs with a clear gap between pairs, and add anger marks.
39. **Keep diagram text out of the top band** (HUD and chapter bar, y < 110) and above the captions
    (y > 880). The scope's "BRAIN CELLS" label touched the chapter bar until the circle shrank to r 330.
40. **Show the order of a mechanism.** Adenosine sat in the receptors before the caffeine arrived, which says
    the opposite of the line. The blocked molecule must hover until the blocker has docked, then bounce.
41. **Two labels for one state overlap.** "SLEEPY (FEELING OFF)" on the line and a separate "THE FEELING: OFF"
    switch said the same thing twice and collided: one state, one label.
42. **Small specks vanish at 0.4 scale.** Waste dots of radius 5 were invisible in the contact sheet: anything
    the line names must survive the thumbnail (radius 8+).

### EP03 Part 5: day six, sheep, the news (my own still checks, 2026-12-05)

43. **A screen-space overlay over a 3D room must clear the subject in every camera.** The thought bubble sat
    exactly over Pip's head in the bedroom wide; then its trailing circles landed on Pip's chin. Find where the
    subject projects (render a still first), put the bubble in the empty part of the frame, and point the trail
    at the head from outside it.
44. **Kill a bubble on the cut, not on the next word.** The bubble faded on "close", 0.4 s after the cut to
    the close-up, so it hung over the new shot. Fade it on the line start the camera cuts on (`l1`).
45. **Check the clock against the story.** The scaffold had the sheep scene at 2 a.m., when Pip's shift
    (4 p.m.–8 a.m.) has Pip at work: it is now 8:30 a.m., home after the shift, curtains drawn.
46. **Counters must end on the spoken number.** "All week" ended on DAY 6 (floor of 6 × progress); round it
    so the count lands on 7.
47. **Rotated labels and crack lines on one narrow shape collide.** "THE RULE" written up the dam was cut by
    the cracks: label the wide base, crack the top.
48. **An apostrophe in a word anchor breaks Bash quoting** (`sheep@L1:don't`): pick a neighbouring word
    for stills, or quote with a script file.

### EP03 Part 6: midnight (my own still checks, 2026-12-05)

49. **One actor per seat height, and one per place across a cut.** A pose blend takes 0.5 s, so a driver who
    becomes a bench sitter (seatY 156 → 112), or a runner who reappears at a door 2 km away, glides between the
    two. Stage them as separate actors with `until` / `from` on the cut (theoBus → theoBench, pipDoor → pipBench).
    The same goes for a change of look (Theo's cap moving onto Pip): swap actors on the cut.
50. **A one-sided inner wall turns a window into a solid wall from inside.** The bus's kerb wall had a full
    inner quad (no openings), so every camera inside the bus looking out saw flat grey. Cut the same holes in
    the inner face as in the outer one. A poly with a `normal` is culled from behind, so check both sides.
51. **A camera 400–700 units from a face is a giant head.** With fov 40–50 the head (~100 units) fills a fifth
    of the frame and the body falls out of the bottom; "behind Pip at the door" showed only the back of a head.
    For a figure whole, stand off 1100–1300; for a two-shot, frame from the side the faces point to.
52. **A vehicle is too narrow to frame a seated driver from inside.** The diagonal from the driver to the
    windscreen is ~330 units: his head was cut at any sensible lens. Shoot him through the windscreen from
    outside (~900 away, fov 32–34), or from the doorway.
53. **Check what the line of sight passes on its way.** The bus's front corner clipped Pip from a kerb camera
    (the sight line crossed x 589 at the bus front, 21 units outside the 568 corner); a bench sitter sat in the
    foreground of the walk-off; a runner's head filled a corner because the camera stood in the runners' lane.
    Work the sight line through every solid (and every crowd lane) before rendering.
54. **Watch-checks read as chin-touches** when the hand rises above the chest: keep the forearm level at chest
    height (sF 10, eF 70) and drop the head (36).
55. **Braking that keeps its speed:** a cubic ease of T s covers v·T/3, so a bus at 1460/s stops in
    T = 3·d/v. The same ramp in reverse (ease "in") pulls cars out at speed.
56. **An opaque board can wipe away to the 3D scene behind it** (the drop board slides up on the line that
    starts the 3D shot): a cleaner change of mode than a cross-fade.
57. **Day and night in one street:** reuse the night room with `day: 1, power: 0` (natural sky, nothing
    darkened, windows reflecting the sky) rather than building a second set, and repeat a framing (the high
    wide at midnight and at 2 p.m.) so the change reads at once.

### EP03 Ripple Report, end card, teaser (my own still checks, 2026-12-05)

58. **Measure an existing overlay before putting a board beside it.** The report panel and its answer pills
    run to x ≈ 1390, not the x 1000 I assumed: the first report board sat on top of the facts. Render the
    scene bare first, then lay the board out in the space that is really free (here a 480-wide column).
59. **A montage slice hides overlays, so a board scene plays as an empty void.** Slices now keep their
    `diagram` overlays (text overlays still stay out): for a board scene the diagram is the picture.
60. **An opaque title card swallows the slices under it.** The teaser's last two slices played behind the
    title from "clock" on. Time the title to start after the slice it should follow ("choice"), and cut the
    slices it would hide.
61. **Let the teaser's picture land on its own word.** The single clock's "!" pops on "clock" because the
    slice starts at the dilemma's "midnight" minus the 0.6 s between "And" and "clock".

### EP03 render review (the user's notes on the full render, 2026-12-06)

62. **A sleeper is more than a head on a pillow.** Shape the duvet over a body (legs, then a higher torso
    hump) and lay both arms on top of the cover (bedroom option `sleeper: 1`). Only the head showed before.
63. **Numbers belong on the prop.** The alarm clock was a flat card: its digits stuck out past the edge and
    shook. A clock is a box with feet, and its digits go through `decal()` (`rooms/decal.tsx`) on its front face,
    inset from the edges.
64. **A person pushing something holds it.** `Actor3.grip {f, y, w}` puts both hands on a bar (two-bone IK).
    The mower is a real model (deck, skirt, engine, grass bag, spinning wheels, handle and grip bar).
65. **No road may end in the void.** Ground runs to ±90000 and roads from −60000 to 70000. A fog band hides
    the far edge: the room returns `fog {color, start, end, after}` and the Stage draws a screen-space gradient
    after the far items. `after` (the skyline) draws over the fog, so it rises out of it. Keep `start` far
    (street 15000, terrace 9000, bedroom view 6000), or high shots turn into a wall of colour.
66. **Furniture at real heights.** The office desk was 40 cm high and the manager's thighs went through it.
    A desk top is ~74 cm (148 units). A laptop is a model: base, keyboard, trackpad, and a tilted lid with its
    screen facing the person using it.
67. **Things that sit on or in other things flicker** when they are separate items with overlapping boxes:
    the laptop on the desk, books in the bookcase, the mower's wheels. Make them ONE custom drawable that
    draws its parts in camera order with `drawOne()`.
68. **Crowds need collision.** People walked through each other. Now each walk lane holds two file lines
    (one per direction, at least 75 apart), with one speed per line and people spaced along it, so nobody
    overtakes or passes through anyone (`crowd()` and `runners()` in `no-sleep.ts`).
69. **Vehicles need every face.**
    - The tram had no back: it now has a rear wall with windows, the band and a number board.
    - Glass goes only in the windows; the cream band covered the door opening.
    - Wheels turn along the axle: a tread disc in the side plane, never facing the camera.
    - Wheels go inside the side-wall item; as separate items they lost the depth sort to the body.
    - Front and rear bounds must cover the bumpers, or bodies slide through them.
70. **The seat rule.** Sitters on benches and bus seats drew behind them. Mark seats: `seat: "base"` for a
    cushion (always under the sitter) and `seat: [nx, ny, nz]` for a backrest (its outward normal: in front of
    the sitter only when the camera is on that side). The sort uses it only when the box test can't decide.
71. **Boarding through a door:** a person in the doorway straddles the side wall, so the sort can't decide.
    Bias the side walls back (`bias: -4000`) so whoever is in the opening draws over the wall. Watch for sort
    cycles too: wall, a passenger by the door and Pip made one, and Pip vanished; the row by the door is empty.
72. **Buildings need depth.** Flat house fronts showed the void when the camera swung round. Windows now open
    on rooms (back wall, sides, floor, ceiling, curtains, sill), doors sit in reveals, houses have back walls
    and back roofs, and a second row of houses stands behind.
73. **The globe needs real continents.** `overlays/earth.tsx` has hand-simplified lon/lat outlines
    (continents, big islands, the Caspian, city lights) drawn as an orthographic globe. Far-side points fold
    onto the rim and edges are cut every 3°. Earth turns west to east: `lon = 170 - t*4`.

### EP03 vehicle recheck (the user caught the tram with no side, 2026-12-06)

74. **Never fix layering with a big bias.** To let Pip show in the tram doorway I biased the whole side wall
    back (`bias: -4000`); the wall then drew behind every seat and passenger, and the tram lost its side. Split
    the item instead: the tram and bus sides are now panels between the doors, plus a lintel over each door,
    so someone in a doorway is clear of every panel.
75. **Windows along the whole wall.** A fixed 560 step left blank wall beside each tram door, so Pip vanished
    behind it while walking to his seat. Each stretch of wall between doors now gets evenly spaced windows.
76. **Keys sort by time, not by the order they are written.** Pip's sit key at `It's+0.3` fell BEFORE his
    walk key at `hop+2.3`: he sat, stood up and walked back to the door. Check where anchors really land
    (`frames.mjs`) when two keys use different words.
77. **Every wall needs an inside face.** The bus front and back and the tram front were one-sided; from inside
    they were culled and the street showed through. An unlit cabin (engine off) is dim grey, not near-black
    (it read as a hole).
78. **The painter's sort, fixed at the root** (a bus lost its roof in the convoy shot; the desk covered the laptop):
    - When two boxes are apart on two axes that give opposite answers, neither can hide the other: no
      constraint. Taking the widest gap added a false edge that closed cycles.
    - A box crossing the camera plane had no screen outline, so it "overlapped everything". Boxes are now
      clipped at the near plane, and pairs are tested by their projected outlines, not rectangles.
    - Parts that hold up a seat or table belong to its item (chair stem, bench legs, desk legs), and a desk a
      sitter's knees go under is `table: true` (in front of the sitter only when it stands between them and
      the camera).
    - Broken pairs over the whole episode went from ~47,000 (450 sampled moments) to 4.
    **Run `node scripts/sort-debug.mjs <episode> --scan` before rendering a 3D episode**; inspect any moment it
    lists with `node scripts/sort-debug.mjs <episode> <scene>@<t>` (it prints the cycle).

79. **Guards, not memory.** Every fault above is logged with its rule and guard in `3d-qa-checklist.md`.
    `npm run preflight -- <episode>` gates every render: typecheck, anchors, key order (it caught one more: a
    12th knock landing after "face"), motion audit and the sort scan. The sort also no longer depends on argument
    order when the camera sits on a seam between two boxes.

### EP03 far buildings (the user, in Studio, 2026-12-06)

80. **Far buildings are the same buildings, further away.** The distant city was a band of flat cards scattered
    at random, all facing -z. Down the street it stood across the road as a wall of towers facing the camera;
    out of the office windows (looking -x) it stood side-on. Now the street's own rows run on past both ends
    (plain blocks past the shops) and haze into the fog, and `cityBand` builds solid blocks with roofs in rows
    along streets, fronts toward the viewer (`facing`), far rows under the fog band. A blackout wave
    (`darkZ`) now starts out in the fog so the far blocks go dark first. Also: an anchor like `L3:out-1` does
    not parse (the word swallows "-1"): write `L3:out-1.0`.
81. **Two faces means the roof too.** The bus walls got inside faces (lesson 77) but the roof was a box with no
    bottom face, so from inside and through the windscreen the sky showed where the ceiling should be. It now
    has a ceiling with a strip light. Also: every render script left its bundle (a full project copy) in the
    temp folder; 188 of them filled the C: drive. The scripts now delete their bundle on exit; if a still ever
    fails with ENOSPC, clear `%TEMP%/remotion-webpack-bundle-*`.
82. **Music has to follow the stakes.** EP02's feedback: the narrator stayed calm and a chill piano bed kept
    rolling under the countdown and the cars losing their brakes. The in-house beds loop one mood per
    chapter. From EP03 every stretch gets a scored cue made to its length (ACE-Step 1.5 locally), darker and
    louder where the story is tense. Pin each cue's tempo (`bpm`): the planner chose 70 BPM for a city rush.
    The narrator's emphasis still comes from the script and sound design (short lines on twists, stingers,
    the music dropping out before a reveal), never from style-prompting the voice. Done in EP03: `sting.wav` /
    `reveal.wav` land on 15 twist words with the music dipped just before (scene `musicDips`); measured, the
    music falls to about -32 LUFS before "It *isn't*" and the hit peaks ~2-3 dB over the voice.

### EP02 thumbnail CTR (the user, from YouTube analytics, 2026-12-06)

83. **Design the thumbnail for the phone feed, not the 1280×720 canvas.** EP02's first thumbnail
    (`Thumb-GravityOff24h`) had a poor click-through rate. It was a wide, busy sky with a small Pip, mid-blue
    on mid-blue (low contrast), and three lines of text that only repeated the title. v2
    (`Thumb-GravityOff24h-v2`, component `ThumbPhone`) has:
    - one focal point: Pip clinging to a lamppost, his body streaming up like a flag, with the lamp's warm
      glow right behind his face;
    - a strong value split: black space with stars at the top, bright street-level blue at the bottom;
    - recognisable everyday things falling UP with speed lines: a bus, a house, a blob of sea water with a fish;
    - 2–3 words that add curiosity instead of repeating the title ("DON'T / LET GO"), on the darkest part of the
      frame with a dark outline.

    Always check a thumbnail scaled to 360 px wide next to the old one before upload. Face rules: an open
    mouth (`shocked`) reads at phone size, a wobbly mouth (`scared`) does not. When the figure is rotated,
    turn the head back upright with the pose's `head` angle (here -100 against a -110 rotation).
    EP03's `Thumb-NoSleep` follows the same rules. A head against a busy background (lit windows) needs a
    dark disc and the brand ripples behind it. A figure turned 0.55 toward the camera hid both raised arms
    behind the head; at `turn` 0.15 both showed but the user rejected it: he read as sideways, one hand pointing
    each way. **A thumbnail hero faces the camera square with mirrored arms.** The rig can't do that from a pose
    (the turn folds the arms' forward reach into depth), so `ThumbNoSleep` places the joints directly
    (`joints`, `turn` 1), with the right side mirrored from the left. Then the user caught one arm greyed out:
    the back limbs are drawn darker for depth side-on, which is wrong for a figure facing the camera.
    `StickFigure` takes `evenLimbs` for that (off by default, so EP02's front-facing sitters stay as uploaded).
    Use it for any figure square to the camera in thumbnails and new work.

### Engine upgrade & EP04 staging (still checks & Studio review, 2026-12-08)

84. **Keep `ForegroundFrame` silhouettes in lens space, not world-space `<Layer depth={1.18}>`.** At high POV
    or close-up zoom, world-space foreground frames scaled completely off-screen. Anchoring `ForegroundFrame` in
    1920×1080 lens space with subtle camera-coupled parallax keeps doorframes, desk edges, and OTS shoulders
    reliably framed at every zoom.
85. **Never stage an EP04+ episode on legacy flat 2D sets when 3D `stage3d` rooms exist.** The 2D flat sets
    immediately read far below EP03's quality bar. Match or exceed EP03's formula: ~22–35 short scenes, bespoke
    word-keyed visual boards, cold-open montage, logo sting, rule card, and chapters. **But every episode gets its
    own sets** (see 90): reusing EP03's office/street/terrace/bedroom made EP04 read as a rerun.
86. **In `terrace.tsx`, stand doorway speakers on the outer doorstep (`x: 855`) rather than inside the hall
    (`x: 960`) for angled doorway close-ups.** Theo's front wall item (`x: 898..902`) packs the adjacent bay-window
    room's back wall (`x: 1320`) inside the same item, so from `z < 250` looking diagonally into `x = 960`, the
    front-wall item sorts in front of `x = 960` and the bay room's back wall paints over the doorway. Standing
    Theo on the stone doorstep (`x: 855, ground: 60`) sorts cleanly in front of `x = 898` from every angle.
87. **In `office.tsx`, angle Pip's face close-ups toward the bookcase wall (`yaw: 122–125`, `x: -350, z: 980`).**
    Looking back at `yaw: 140` from `z: 1120` looks past the open `-z` wall (`z = 0`) and exposes raw blue sky
    behind Pip inside an interior office.
88. **Em-dash-joined words (`eyelids—down`, `digits—four`) are one token to `resolveAt`.** Never target a word
    touching an em-dash without spaces as a word anchor; pick a clean adjacent word (`L1:taped`, `L1:nine`) and
    verify with `check-anchors.mjs`.
89. **Give `StakesTracker` explicit flex gap and `whiteSpace: "nowrap"` on the primary readout**, and time
    `TitleCard` after the teaser's final spoken line (`hold: 2.2`, `at: "L1.end"`) so title letters never collide
    with bottom captions.

### EP04 overhaul (user review 2026-12-10: "same location, ugly sideways hair, not cinematic, lacks effects")

90. **New episode, new locations.** EP04 now has five purpose-built sets: `boardroom` (glass 25th floor,
    corridor, screen modes), `diner` (LUNA'S, day café / rainy neon night, window street), `apartment` (Pip's flat,
    curtains, radio, clock, `past` flashback and `morning` switches), `train` (subway car, tunnel streaks) and
    `lobby` (glass lobby + street + Route 14 bus with a sliding door Theo rides via `ride: "busZ"`). Shared props
    live in `rooms/furniture.tsx` (chair, table, laptop, mug, plant, rain on glass, pendants, glowAt). Give each
    set a fourth wall so reverse shots never see the void.
91. **Hair must read from every angle.** `StickFigure` now draws a symmetric front dome + fringe when facing the
    lens, a mirrored second curtain for long/bob hair, and a dedicated `hairFromBehind` (skull cap + back panel)
    when the head turns away. QA with the `Dev-HairViews` still (6 styles × 5 views) after any hair change.
92. **Stage per-scene in a sidecar file** (`<episode>.stage.ts`, spread with `...STAGE.<id>`) so the story
    file stays readable. Aim cameras with `aim(at, from, to)`: it computes yaw/pitch, pushes face shots back to
    ≥450 units, widens the lens until a head fits (~290 px medium, ~380 px with `cu`), and sets DoF focus to the
    target when `focus` is given.
93. **Effects are 3D, not pasted inserts.** Recall tags (`tags`) and the playback frame (`replay`) live in
    `stage3d/recall.tsx`: flash, closing focus brackets, leader line and label pinned to the object in the world.
    A full-screen diagram must end before a pops beat (EP04 fan_board ends at "forty-seven").
94. **Cut, don't slide, when an actor relocates between shots.** A key 0.04 s before the jump holding the old
    position, then the new position on the cut, plus a held yaw before each turn; otherwise actors moonwalk
    or spin across the frame.
95. **No em dashes in spoken lines at all** (commas, or "..." for an interrupted line). The voice reads them fine
    and anchors stop breaking.
96. **The end card teases the next episode in production** (EP04 → "What if everything could pass through
    walls?"). Flint is a `SpeakerId` (`"flint"`) for Ripple & Rift crossovers from EP05.

### EP04 second review (2026-12-11)

97. **A pointer must point at a real object in the shot.** Tags floating at a head, a black screen or empty air read
    as clutter. If nothing in the shot is the memory, use `pops` instead (screen-space cards, `stage3d.pops`):
    `layout: "list"` fills a readout column on the spoken words; `"burst"` pops cards faster and faster
    (gap shrinks as the pile grows), each card in a free spot that never overlaps another, clear of the HUD, the
    chapter label, the captions and the face, until the edges fill and the overload piles onto the middle.
    Every card in a burst is unique text (no repeats).
98. **Text must fit its card or sheet.** Card width comes from the text length (0.64 em per glyph + padding); the
    paper insert splits a long line at " · " and shrinks each line to fit the sheet.
99. **Props must read as what they are.** A mug is a 16-facet cylinder with coffee and a handle (its own item so
    the sort puts it in front or behind; at right angles to a sticky note so both show). A receipt lies well inside
    the counter edge, with the coffee beside it; actors who would show through a top-down prop shot leave first
    (`until`).
100. **No shots from outside a rainy window.** Rain between the lens and the glass reads as rain indoors; shoot
    the window from inside, with the rain beyond the glass.
101. **Standing passengers hold something.** `hold: { at: [x, y, z], from?, until? }` on an actor puts the
    nearer hand on a world point by IK (poles at shoulder height); stand them beside the pole, not mid-aisle.

### EP04 finishing (2026-12-11)

102. **Props get real detail when the camera goes close.** The laptop is now a 60 x 42 aluminium body with a
    keyboard well and key grid, trackpad, hinge, a lid with bezel, a slide on the screen and a logo on the back
    (`furniture.tsx` `laptop`). A plain box with a panel read as "not a laptop" in the pitch close-up.
103. **Match each speaker's voice to the character.** EP04's `npc_b` (Vance, a woman) was pre-wired to a male
    British voice; she is on `warm-woman`, Theo on `british-alt`, Pip on `warm-guy`, the narrator `explainer`.
104. **Episode files that import a sidecar must use the `.ts` extension** (`./x.stage.ts`, with
    `allowImportingTsExtensions`): the node scripts (voice, music, preflight) load episodes with Node's own
    loader, which does not resolve extensionless imports.
105. **Re-roll short takes the aligner flags** (transcript match under ~90%) with `voice.seeds`
    (`{ "scene:line": n }`); only those lines are re-voiced.
106. **Before voicing, check the VoxCPM2 weights exist** (`D:/voicestudio/models/models--openbmb--VoxCPM2`). They were
    missing on 2026-12-11 and were downloaded again (4.96 GB, `snapshot_download('openbmb/VoxCPM2',
    cache_dir=r'D:\voicestudio\models')` with the voxcpm-accel python). Don't delete that folder in clean-ups.
107. **(Superseded by 113.) Two looks in one episode switch on a story break, not mid-scene.** EP05 stays 3D (Pip's world) until the
    narrator's "Wait.", then the painted Rift look (`spec.rift`, `src/rift/stage/RiftStage.tsx`) takes over for the
    tear, the fight and the choice, and 3D comes back at the station. A scene is one look or the other.
108. **Rift keys carry forward.** A Flint, Warden, figure or portal key that leaves a field out keeps the previous
    key's value. So a landing after an airborne key must name `y: 880` (the road), or Flint lands in mid-air.
    Strike poses already carry their airborne height (`dy`); key them at `y: 880` and let the pose lift him.
109. **Wrap sampled body angles to ±180.** Flint's timeline body angle accumulates whole turns (-360 after the
    flip). Mixing "idle" (0) with "shoulder" (-360) spun him through a lying pose. `presets.ts` wraps them.
110. **Parked cars sit inside the kerb lane, clear of lampposts.** The avenue's cars were centred at ±520 and
    reached x ±700, through the lampposts at ±650 (the cyclist rode through a car). Now ±430. Also check every
    street camera for parked cars or the bus filling the foreground; lift the camera (y 420+) or move the car.
111. **A sky shot under a canopy needs a ray check.** The station canopy (y 600, x up to 360) hid the star; the
    shot now sits at the platform edge (x 460, y 160) after the train has gone.
112. **Designed voices: keep the prompt short and check the pitch.** VoxCPM2's design prompt plus text must fit
    1024 tokens (a 101-token prompt failed). The first Flint designs measured 253–301 Hz (too high for a young
    man); "a low, slightly raspy voice" gave 157 Hz (seed 11), just above Pip (146 Hz). Normalise quiet samples
    (the Okafor design peaked at 0.19) with loudnorm before using them as a ref.

### EP05 review (2026-12-12): the user's notes. Checklist: `scene-verification.md`

113. **Keep the tear in the street.** The cut to the painted Rift look "doesn't make any sense": the tear and
    the split now happen in the 3D avenue, with the portal standing on the road (`rift/stage/WorldRift.tsx`).
    Its glimpse is clipped to the tear's own shape, and the moon is a plain moon (it had clock hands). The
    Shadow Warden comes OUT of the tear. Never darker than `dusk` 0.5.
114. **Props are modelled, never boxes** (`stage3d/rooms/props.tsx`): cars, lampposts, a football, keys, a
    suitcase, a cap, a bus and the train. Text is laid on its paper and fitted with `textLength`.
115. **Runners face where they run** (automatic in `actor3d`). **Positive `tilt` leans back, negative falls
    forward**: lean INTO a wall with a negative tilt and a hand on it. **Lying down is `relaxed` + tilt 90 +
    `bedY`, never the `lie` pose.** Pip fell the wrong way, and the lie pose deformed and shrank him.
116. **A single tilt key lasts the whole scene.** Pip lay flat through his whole run in the split, because his
    only tilt key was the final 90. Key `tilt: 0` where the lean begins.
117. **Hands on what they hold.** The newspaper floated above the man's head with no hands on it. Use `grip`
    (keyed `y`), with the hands just in front of the paper. A moving hand on a moving prop uses the same
    ease (`hold.linear`). Theo's suitcase is placed with `suitAt()` so his grip is on its handle.
118. **Glasses on the back of the head.** Accessories now fade with the face (`StickFigure`).
119. **The phone rang over Theo's line.** Ring sfx stop at the answer (`sfx.until`), and the call screen goes
    live at `answer`. Check every sfx's end against the next line.
120. **Key moments must be unblocked.** A parked car hid the kid's kick and Theo's run, and a lamppost filled the
    frame. Check each action still for anything between the lens and the action.
121. **Pip must not crouch through an eight-line explainer.** Key acting on the words (`rule_explain`).
122. **Teaser slices start about a second before the action word.** A slice taken at a line's first frame
    showed a car and a kid's back.
123. **Show a lying body side-on.** End-on, it reads as legs in the air.
124. **A long face's decals need a big `lift`.** The train's side panel covered all its windows and doors.
125. **Hand-made clips.** The user makes EP05's Flint scenes elsewhere. Drop one in
    `public/episodes/<ep>/clips/<scene>.mp4` and it replaces that scene's picture; the scene's own sound and
    captions still play.
126. **THE MUST RULE: is it physically possible, and is it how the real world shows it?** It sits at the top of
    `scene-verification.md`. Train wheels showed over the platform (the deck was underlay, so the train painted
    over it). The wheels sat outside the rails. Pip stood up and then sat on a stranger's floor. Now the deck
    is an item that hides the underframe, the wheels sit on the rails, and Pip gets up and heads for the door.
127. **Phasing is a cut at the surface.** "A little too hard" showed Pip falling and fading. Now an actor's
    `phase` plane hides everything past the wall: head first, with a glowing seam. The wall ripples
    (`stage3d/phase.tsx`: `phaseClip`, `PhaseRipple`, `PhaseSeam`). The actor's depth box is clamped to
    the visible side, or the wall gets painted over him.
128. **Animate the action itself.** The kid's kicks weren't animated (the ball just moved). There are now
    `kickBack` and `kick` poses, four kicks timed so the ball leaves the foot on each strike, and a per-key
    `blend` for fast pose changes.
129. **Pavement trees stood in the lens.** Trunks are now cylinders, and there is no tree in front of the
    gable wall.
130. **A ripple disc on a lamppost faced the wrong way** (user). A flat surface ripple can't wrap a 5 cm
    post. The post now reacts itself: the struck section glows, 3D rings run along it, and sparks follow the
    bike's line. The disc effect stays on walls and mugs only (scene-verification 7b2).
131. **The bike was a cartoon frame with a rider who didn't pedal.** It is now a real bicycle (spoked wheels
    that turn, cranks that turn) and a rider who pedals (`pedalA` / `pedalB`).
132. **Final-pass catches (whole-episode contact sheet, `sheet.sh` over every line).** Grandpa walked
    through a pedestrian at the end of "everyone tiptoes": they were on the same line, so lanes are now a metre
    apart. Theo ran down the tree line with the lens in line with the trunks, which hid him. Pip's platform run
    started beside a canopy column and right next to the lens. Pip landed half out of frame under the
    captions. Lesson: run the whole-episode sheet (`<scene>@0.2`, `@L<n>+0.9`, `@end-0.1`) after every
    round of fixes. It finds what one-scene checks miss.
138. **A leaning body lost its grip** (user). Theo leans back while his suitcase drags him toward the tear, and
    his hands floated above the handle. `actor3d` solved `grip` / `hold` first and THEN tilted the whole
    skeleton about the hip, hands included. Hands on props are now solved after the tilt, from the tilted
    shoulders to the world point, so any tilted actor keeps hold of a handle, a pole or a wall.
139. **The final pass missed a head in the lens.** At "It reaches for … Theo." the camera sat right behind
    Pip, and his head filled the frame. The whole-episode sheet showed it, but I read it as an
    over-the-shoulder shot. Rule: if a foreground head covers the subject the line names, the shot fails.
    The camera is now on Theo's front-right. Also: never put a camera behind the tear's plane
    (z > crackZ), or the tear sits between the lens and everyone in front of it.
140. **Music nobody heard** (user: "add attractive music in the background"). EP05's 12 ACE-Step cues were
    made and wired in, but the mix buried them: volume 0.28 (-11 dB) plus a strict -14 dB duck put the music
    about 21 dB under the voice while anyone spoke. The narration barely stops, so on a phone the music was
    simply gone. The new EP05 levels are `volume: 0.38, duckDb: -10`: about 14 dB under the voice while anyone
    speaks (EP02, approved, was 17) and about 5 dB under it in pauses over 1 s and wordless moments. Measure it
    (cue LUFS + 20·log10(volume) + duckDb against the VO's LUFS) rather than trusting the numbers.
141. **Visual hooks that keep people watching** (user). They're built from what is already said, since the VO is
    final:
    - **The deadline on screen:** the HUD's second line counts down the minutes to Theo's train ("80 MIN
      LEFT") and ticks down from the last scene's value at every time jump: `hud(tag, left, prev)` in
      `birth-of-the-rift.ts`. It keeps the episode's open loop in view the whole way.
    - **Punch-ins on the stressed words** (MOSTLY, HUNDRED, GONE, HARD, OPEN, SOMEWHERE…), each paired with
      the sound effect already on that word.
    - **Speed lines on runs and a shake when the tear rips.**
    - **Finish a pose change before a punch-in lands.** Pip's arm crossed his face mid-blend on "HUNDRED", and
      the zoom pushed his head out of frame.
142. **The retention check was blind to 3D and Rift scenes.** It counted only 2D keys and reported 20 dead
    stretches (292 s), nearly all false. `deadStretches(…, deep)` now also counts every keyed
    `at`/`from`/`until` in `stage3d` and `rift` and a diagram's `beats`. Only the report uses it; the
    render's auto push-in keeps the shallow list, so finished episodes don't change. The real gaps left were
    in the Ripple Report. They now have their own animated beats: protons tunnel and fuse on "tunnel", and a
    wave splits at a wall on "leaks".
143. **The hand didn't go through the mug on "through"** (user). The moving hold eased from "grab" to the end of
    the next line (7.5 s), so on the word the hand had only reached the mug's near side. On top of that, Pip's
    arm (110 long) couldn't reach past the mug from x -530, so it stopped short whatever the target said. Now:
    - `hold.keys` gives waypoints (rest, move on the word, rest).
    - Pip steps up to the worktop before "grab" and leans in on "through".
    - The hand sweeps through the glassy mug on the word. The mug draws over the hand inside it (a depth
      `bias` while it's ghosted). On "Through solid ceramic" the hand pulls back through.
    Rule: an action the narration names happens ON its word, and the body must be able to reach it.
144. **A reach check for 3D hands.** `actor3d` records every `hold` / `grip` target beyond the arm
    (`REACH_MISSES`). The preflight 3D scan (`sort-debug.mjs --scan`) reports and fails on them, using the
    renderer's own `holdAt` / `gripAt` (moving and keyed holds, grip windows). On its first run it found:
    - the mug hold, while Pip's lean eased off;
    - Pip's palm on the wall at head height (y 300), 22–56 out of reach: the hand hung in the air;
    - Theo leaning back against the drag, 6–7 short of the handle. The case now rides 9 closer
      (`suitPull`, `THEO_GRIP_PULL`).
    All are fixed. The 2D motion audit never covered 3D actors.
145. **Theo's hands drifted off the suitcase again, and he went first** (user, tear scene). His grip was a point
    in front of his body, and the case was keyed on its own with the "same" keys. But actor keys and set keys ease
    differently: "in" is a cubic for actors (`stage.tsx` `track`) and a bezier for set keys (`timing.ts`
    `easeFn`), and their defaults differ too. Mid-drag the two came apart by up to ~50, so the hands floated
    beside the handle. And the case stood at his knees, so it read as him pulling it, not it dragging him.
    - Now rooms expose grab points (`RoomBuild.anchors`; avenue: `suitHandle`, the telescopic handle's bar).
      `grip: { anchor, w }` and `hold: { anchor }` lock the hands to the prop however it is keyed. The reach
      scan checks them too.
    - "Drags him like a kite": the case goes first (it tips and lifts from "sliding"), then flies ahead at chest
      height, lying back so its fully extended handle points down at his hands. He leans back with straight
      arms, heels skidding, and only starts sliding a line later (`kite()`, `DRAG` in the stage file; all
      keys "linear").
    - The scan measured that his braced shoulders are 64 BEHIND his heels, so the handle can only be 34 ahead of
      his feet. Guessing 80 left the hands 30 short.
    Rule: a moving prop someone holds gets a grab point, never a matching set of keys. Whatever does the pulling
    moves first and is ahead.
146. **The music still couldn't be heard after lesson 140** (user). I measured a 30 s audio-only render (`npx
    remotion render <comp> x.wav --frames=a-b --codec=wav`, under a minute). At 0.38 / -10 dB the music sat
    ~17 dB under the voice, not the ~14 I had calculated. The lines are 0.8 s apart and pauses under 1 s stay
    ducked, so the music never rose between them. Now `volume: 0.5, duckDb: -6`: in the gaps the floor rose from
    about -28 to -23 LUFS (momentary), ~8 dB under the speech. Measure the mix, don't compute it ("Guessing instead of measuring", below).
148. **A 1 px dark strip down the left edge of every episode** (found before the EP05 render). `Episode.tsx` had an
    uncommitted `style={{ translate: "1px 0px" }}` on every scene's `<TransitionSeries.Sequence>`. That is what
    Remotion Studio writes when something is dragged (or arrow-nudged) in its preview, here by accident. It sat
    in the working tree for days; I kept it out of commits as a "user edit" but never asked about it. The owner
    had it removed. Rule: a `translate` style that Studio wrote into a scene wrapper is a stray nudge. Ask about
    it the first time you see it, and check `git diff remotion/src/engine` before every render.
149. **The channel reveal "doesn't look properly aligned and good"** (user, after the EP05 render). The board
    had three axes:
    - the background seam on one diagonal (1160,0 → 760,1080);
    - the logo split along another (±80 around x 960);
    - the wordmark on x 960.
    "RIPPLE" ended 20 px left of centre, "&" was centred, and "RIFT" started 20 px right of it, so the ~50 px
    ampersand sat on top of both words. The Rift half was two irregular, rotating octagons, and the Pip and Flint
    labels sat at y 1000, inside the captions.
    The fix (`ChannelRevealDiagram`):
    - ONE vertical axis carries the seam, the logo split and the "&". The wordmark is centred on its "&", with a
      52 px gap to each word.
    - The halves are the same rings: smooth mint circles and faceted gold 12-gons. Each 12-gon has a vertex on
      the seam, so its facets meet the circle exactly there.
    - The void spreads out from the crack.
    - The old name fades out before the new one fades in, on the same line.
    - Nothing but the captions goes below y 880.
    Also: an SVG gradient in default (bounding-box) units on a perfectly vertical or horizontal line draws
    NOTHING (its box has zero width), so the seam was invisible. Use `gradientUnits="userSpaceOnUse"`.
    Only this scene was re-rendered and spliced in (HANDOFF, "Fixing one scene after the final render").
    Rule: a title board has one axis, words get measured gaps, and the caption band stays empty.
150. **"SUBSCRIBE is not clearly visible"** (user, EP05 end card). The button was dark ink letters on a cream pill,
    drawn with `Txt`. `Txt` always outlines its text in INK at 0.2 × the font size, which is right for light text on
    a dark scene. On dark letters, that outline filled in the gaps inside and between them until the word merged into
    one dark blob. Fix: the button is a mint-to-gold pill (Ripple to Rift) with plain `<text>` in ink, no stroke,
    plus a soft gloss and a gentle pulse. Contrast is about 10:1. Only the end card was re-rendered and spliced in.
    Rule: never use `Txt` for dark text. Dark letters on a light or coloured surface use a plain `<text>`, no stroke.
151. **Re-framing an episode for a vertical Short moves everything the captions must avoid** (EP05 Short, caught
    in its own stills before the render). A 9:16 crop of a 16:9 shot shows the full height at 1.78x, so a body that sat
    well above the 16:9 captions lands right where the vertical captions go (Pip lying on the floor at y ~1300 under
    "A STRANGER'S LIVING ROOM"). A head near the top of the frame hides behind the hook title. And two subjects more
    than ~600 px apart in the source can't share one 9:16 window (Pip and the tear at "Wait.").
    Fixes:
    - `captionY` per shot, or keyed to switch at the source's own camera cut, so the caption jumps with the cut;
    - the hook title leaves before anyone stands up under it;
    - a pan from one subject to the other, timed to the line ("Wait." on Pip, "rips open" on the tear);
    - a scene cut inside a shot needs its own snap key (find it with ffmpeg's `scene` filter on the master).
    Rule: after re-framing, check one still per caption chunk for faces and bodies under the text, not just one
    still per shot.
152. **EP06 ages are data, not looks.** Every actor carries `age` (fixed, or one value per shot). Under twenty it builds
    the real body: CDC median height for the age, a head that is nearly grown on a small body, thin limbs, and the adult
    scarf hanging almost to the floor. From the mid-thirties it greys the hair and adds lines. People never grow on
    screen: cut to the next age. The height table also corrected the script: boys lose height from about sixteen, so
    "at thirteen you start getting *shorter*" was wrong and became "*small*" (a size anybody would notice).
153. **A small body changes the whole set.** An eight-year-old's shoulder is at y 153 with a 78-unit arm, so he can't
    write above his own head, can't reach a cap across a table and can't be seen over a table top. Give him what a real
    child would use: a step stool (`stool 1`), climbing onto the table, hopping off the chair. The note "on his scarf" was
    behind the table edge in every seated angle, so he now pins it standing.
154. **Every scene's first pose blends in from "stand".** The engine eases poses over 0.5 s, the first one too, so each
    seated scene opened with people sitting down and hands arriving late. In a stage file, give every actor a key at
    `at: -1` with the first pose, and start a hold that should already be there at `from: -1` (`poised()` in
    `age-in-reverse.stage.ts` does both). EP04 and EP05 were finished without it; don't change the engine under them.
155. **x, z and yaw ease over the WHOLE gap between two keys.** "Stands here at 0, is there on this word" comes out as a
    slow slide or a slow turn. Add a hold key just before the move. `node scripts/stage-audit.mjs <ep>` lists slow
    turns, slides, people faster than people, camera keys out of order and whip pans. It must report 0.
156. **No check sees a person standing inside furniture.** Theo stood in the kitchen counter for a whole scene and the
    sort scan, reach check and motion audit all passed. Compare every standing position with the room's marks (the comment at
    the top of each room file), and look at one still per shot (`node scripts/shots.mjs <Comp>`).
157. **The hold picks the hand.** `hold` uses the hand on the target's side of the body, so a carried pencil must name the
    same hand (`carry: [{ kind: "pencil", hand: "B" }]`) or one hand writes while the other holds the pencil.
158. **One object, one place.** The note was pinned to the scarf while the same sheet still lay on the table. Move an object on
    a cut, at the same time in both places. Flat things on a table (paper, a pad) belong to the table's own item;
    as separate items they can be drawn over the hand that writes on them.
159. **Hide a twist's clue from every angle.** Theo's grey hair had to stay secret from Day 10 to the reveal, but a cap still
    shows hair at the neck, and from the front at the temples: the hair shape reaches 10 units below the cap's edge, and five
    shots gave the reveal away in slivers that a small contact sheet barely showed. Until the reveal use a look with no hair
    under the cap (`theoCapLow`). Check front, side and back at full size, plus the montages and chapter cards.
160. **A phone goes to the SIDE of the head.** Straight up from the shoulder it covers the mouth. `phoneEar` and `sitPhone`
    place the hand at the ear for any camera. Raised arms, holding the head and similar poses need a side angle (yaw about
    24 degrees off the lens), or the arms hide behind the big head.
161. **Details that don't fit this cast's big heads:** measure the head before you build round it (a six-year-old's is about 80
    units across; the railings needed a gap of 61 for it to be stuck, lesson 166); close writing on a plane needs `cell` (strips leave steps in the letters); glows behind
    a face wash it out; stars go above the buildings; a landing needs no stair hole in its ceiling; two labels never share a
    height; the HUD owns the top left and captions own the bottom.
162. **A title over pale walls needs `band: true`** (a soft dark band behind the words). Cream letters on a cream wall
    vanished on one slice of the title montage while the others were fine: check every slice. Keep titles off the eyes.
163. **Voices: three things that looked like bad takes.** A voice-design prompt needs token headroom (`max_len - 240`) or it
    fails on long descriptions. Whisper needs silence round a take, or it loses the first word. Our aligner's low score on a
    short line is usually one swallowed letter. `scripts/listen.py` re-transcribes every take without seeing the script. It
    can't judge a heteronym: first list which lines contain one (EP06 has none except "used to"), then listen to those.
164. **Local music generation needs 13+ GB of free commit memory** and 4.3 GB of GPU memory. With Blender or another model open it
    dies with "The paging file is too small" (os error 1455). Wait for the memory or ask; never close somebody else's
    program. Score only after the scene order is final: beds are cut to their scenes.
165. **Measure the mix before the render, from sound only:** `npx remotion render <Comp> out/check/mix.wav --codec=wav`
    (4.5 minutes for a 10-minute episode), then `ffmpeg -i mix.wav -af ebur128=peak=true -f null -`. EP06 measured
    -16.5 LUFS with a -0.1 dBFS peak, so the finishing limiter needs about +0.5 dB of gain in front of it. A music
    cue fades inside its own last 4 to 10 seconds: check the last scene under each bed, and raise that bed or soften the dip there.
166. **"His head is not stuck, the gap is huge"** (user, EP06 railings). I had widened the gap until the head fitted, which is the
    opposite of stuck. Stuck means the gap is NARROWER than the head: bars every 70 units, a gap of 61, a head of 80. Body on one side
    of the bars, face on the other (`stuck`, `Actor3.split`), hands on the bars (`stuckBars`), and the pull moves him a few centimetres
    and no more. Rule: a word in the script that names a physical state (stuck, tight, heavy, full) gets measured, in units.
167. **A jump in time says so on screen.** The user had to ask whether the railings were past or future. `timeTag` puts the time on the first
    shot after every jump ("THE DAY IT STARTS", "24 YEARS AGO"), and a memory looks like one: `memory: true` (old-photo frame and colours)
    with `chrome: false`, because today's age counter and progress bar don't belong in it.
168. **Holding things** (user, EP06: "the hand is small and the phone holding is not correct, his hands showing through mobile, pen holding is
    not correct"). Flat props were painted behind or over a small circle. Now `hold3d.tsx` gives each thing a real place and direction:
    - the phone's screen faces the HOLDER's eyes, so a camera in front sees its back, with the hand over its lower half. The hand is never
      drawn over a screen, and never seen through a phone;
    - at the ear the screen is on the cheek and the hand outside it;
    - a pen goes through the hand, and its POINT is on the paper, the wall or the door frame, following what is being written
      (`hold: { pen: true }` sets the arm back by the pen's length). The other hand steadies the paper (`other`);
    - hands have a real size (`palm` 11.5 units, a fist 11 cm across; EP04 and EP05 keep their 9).
169. **Hands stay round. No fingers, no thumbs** (user: "keep the rounded hands itself, the fingers look scary, just adjust the holding
    alone"). I had answered "the holding is wrong" by redesigning the hand. Change only what was named. A hold reads by size, angle, what is
    drawn over what, and contact, without fingers.
170. **Reuse the models we have** (user: "I thought I already created a model"). I drew a second, worse laptop inside a room file. Read
    `references/asset-library.md` and grep before drawing anything; extend the shared model with an optional argument; add new models to that page.
171. **Run every check while building the scene, not at the end** (user: "to finish the episode in one shot"). Per scene, before the next one:
    anchors, stage audit, `sort-debug --scan --scene=<id>`, then one still per shot at FULL size, zoomed in on every hand, held thing and screen.
    These faults were all visible in stills I had only looked at as small contact sheets.
172. **Things change hands between cuts.** "Camera side" hand is another hand when the camera crosses over, so the phone jumped from left to
    right in four scenes. Carriers are right-handed by default (`handed: 1`; Theo writes with his left, `hand: "B"`), and
    `sort-debug --scan` now reports "X's phone changes hands".
173. **The check must look at what is drawn.** The 3D scan built its own actors, without ages or holds, and passed scenes that were wrong. Picture
    and scan now share `stageActors()`. When a check and a still disagree, suspect the check's input first.
174. **Hands on a table, seen from across it.** A sitter beyond a table is painted before the table, so its top cut off his hands and the pen's point.
    `onTable: <height>` draws the forearms and hands a second time above the top, and turns the elbows out instead of down through the wood. A laptop
    that somebody types on is two items (`laptopItems`), so the hands go over the keys and behind the lid.
175. **No stacked fills on a surface cut into cells.** A white page over a grey screen showed the cell edges as light hairlines. Let the model paint the
    background (`screen`, `bar`) and put only the writing on the plane.
176. **Look at what stands behind a head, and at what cuts an arm.** Mrs. Okafor's plant stood exactly behind Pip's head and made a strawberry of
    him; and a seated arm reached past the mug, so the hand came out on the other side, cut off from its arm. No scan finds either. In each
    still: does anything grow out of a head, and can the eye follow every hand back to its shoulder? Move the camera, or rest the hands on
    the near side of the thing (`BY_MUG` in the EP06 stage file).
177. **A street you can see to the end needs an end.** EP06's sunny street ran on into a bare horizon (the user: "city looks empty at the end. So
    instead add buildings in front and create a sharp left right turn"). `avenue` has `tee: 1` now: both ends are T-junctions, the road turns
    sharply left and right, with rounded kerbs, a give-way line, a chevron board, and a row of real houses facing you with taller ones behind.
    Two honest ends exist: a junction or bend closed by solid houses of the same kit on a real cross street (S1), or rows that fade into fog.
    Open sky between the two rows is neither, and flat towers standing across the road are what EP03 was told off for. Then **frame so it shows**:
    in the old close shot Pip and a parked car hid the far end. The scene opens wide from the road now, with nothing parked near the junction,
    and a car crosses at the end so the turn reads. Wide shots also tilt up enough to show the far roofs and a strip of sky, and keep a shop sign
    out from behind the AGE label.
178. **A walker can spin round in the last frames before a cut, and one still per cut never shows it.** Two causes: the next shot's `yaw` leaks back
    when the key that ends the walk has none, and the engine reads a walker's direction 0.08 s ahead, so it sees the jump to the next place
    as walking backward. End a walk with `x`, `z` AND `yaw` 0.001 s before the new place, and put `jump: true` on the new place (EP06's
    `poised()` adds it on every cut for people who stand). `stage-audit` lists it as `crab`. Look at the END of every moving shot too
    (`shots.mjs --ends`), where a lamppost can also swing in beside the lens.
179. **A bare line has no back.** The far side's door seams showed through the bonnet of a car close to the lens: the stage hides faces that look
    away, but a `line` has no outside. On a closed body, draw seams and handles as thin faces with a `normal` (`car({ tidy: true })`).
180. **Look at the two frames on either side of every cut in the finished video.** EP06 passed every check and every still, and its render still had
    four slips of one to seven frames: an empty table for one frame before the job badge, the knee support and the licence appeared on it; a lab
    sheet flashing up in the blood tube's close-up one frame before the cut; hands jumping off the laptop; and Pip's arms sweeping across his
    driving licence for a quarter of a second. Causes: a set option timed on the word (`"L2"`) when the cut is at `"L2-0.05"`; a jump that
    eased over 0.02 s, long enough to hold a whole frame; a pose that started to blend at the cut. Rules: a prop that belongs to a shot changes at the
    cut's own time, jumps ease over 0.002 s (`before()`), and a pose that must be finished at a close shot goes on TWO keys just before it
    (`"L1-0.06"` and `"L1-0.055"`: the second has nothing left to blend). `stage-audit` lists `late-prop`, `early-prop` and `late-pose`, and
    `node scripts/cut-sheet.mjs out/X.mp4` makes sheets of the last and first frame at every cut: look at all of them after every render.
181. **Patch the frames, not the scene.** A slip of a few frames needs a patch of a few frames: render the range with two or more unchanged frames at each
    end from one bundle (`--frames=a-b --muted`), check with ffmpeg's `psnr` that the first and last frames match the raw render (over 45 dB) and
    only the bad ones differ, then `finish.mjs --patch=a-b:file`. Nine patches took 85 s instead of a 15 minute render. It only works when the
    sound does not change.
182. **Convert the colours with `zscale`, and measure them.** Remotion writes full-range BT.601, YouTube expects limited-range BT.709. ffmpeg's plain
    `scale` made that conversion 4 to 5 levels too dark (a lossless still said 106, the file said 102); `zscale` is within 1. `scripts/finish.mjs`
    does the limiter, the patches, the colours, the HD and the 4K file in one pass, and prints size, frames, loudness and peak. Never judge
    colour from a JPEG contact sheet of a BT.709 file: the JPEG has no matrix tag and looks redder than the video.
183. **In a Short the words get their own strip.** With the hook title and the age counter over a full-height crop, the title sat on Pip's eyes in the
    first second and the counter on every face after it. `band: 400` gives the top of the frame to the title and the counter and starts the
    picture under it. It also widens the window from 607 to 767 px, so a driving licence fits. Captions then sit at y 1460, or above the head when
    the mouth is the joke. The counter has to change on the same whole frame as the picture: round the shot's start exactly as the cut does.

## Voice, timing, mix

1. **Narrator:** VoxCPM2 sounds far better than OmniVoice, and it runs accelerated (nano-vllm) on the laptop.
2. **Never time-stretch or style-prompt the narrator.** The user found every attempt artificial: tempo 0.65 and
   0.88, style prompts, a slowed reference. What worked was a voice *designed* with an unhurried pace, then
   cloned per line.
   - To lengthen an episode, use `sentencePause`, `lineGap`, or more script lines and holds.
3. **Word timing:** whisper put words after a pause 0.3–0.5 s early. Use wav2vec2 forced alignment of the
   script (20–30 ms), with starts snapped to the sound after pauses. Captions light each word at its own start.
4. **Music must be audible and ducked.**
   - Looping `<Audio>` needs `loopVolumeCurveBehavior="extend"` and an integer frame index; otherwise
     the volume curve restarts every loop and fades and ducking land in the wrong places.
   - The mix: narration at 0.8, music ~17 dB under the voice while he speaks, -16 LUFS overall.
5. **Peak limit the final file.** The render's true peak hit +0.5 dBFS where sound effects stack up.

## Process mistakes (mine; don't repeat)

- **Guessing instead of measuring.** Don't guess a render ETA or a mix loudness. Time a short render, and
  measure LUFS and true peak.
- **Rendering when stills would do.** Only render when the user asks.
- **Fake-turning a 2D figure** to stand in for 3D sitting needed three rounds of fixes. When a view needs
  real 3D, build it in 3D.
- **Sorting body parts by depth per frame** made them flicker. Use rules for things that touch.
- **Stopping at one camera angle** missed errors that only show in another shot or mid-move.
- **Trusting a silent anchor.** `resolveAt` throws on a misspelled word, but `L3` in a three-line scene
  quietly clamps to the last line, and a montage slice's `at` belongs to the scene it shows. Run
  `node scripts/check-anchors.mjs <id>` after every staging pass (it checks all of these).
- **Placing stills by scene-local time.** `stills.mjs` takes episode frames: get them with
  `node scripts/frames.mjs <id> scene@anchor ...`. A shot at `end-0.2` of a scene can land in the next one
  when that scene enters with a transition (it overlaps); use `end-0.9`.

## Tooling gotchas (this Windows machine)

- **Never edit source files through PowerShell 5.1** (`Get-Content -Raw` + `Set-Content`): it turns UTF-8
  characters such as `·` and `—` into mojibake. Use the Edit tool or Node scripts.
- **Bash quoting eats code.** `node -e "..."` mangles template backticks and `${}`; a heredoc fed to
  `node -` drops the backslashes in regexes written inside the replacement text (`\s` became `s`). For
  edits that contain backticks, `${}` or regex escapes, use the Edit tool.
- **Shell basics:** Node 22.18+ (scripts import the `.ts` episode files directly) and ffmpeg are on PATH. The
  Bash tool's working directory resets after commands that `cd` outside the project; use absolute paths.
- **Script arguments:** `frames.mjs` uses real scene names and `scene@anchor` (`day6@end-0.2`, not
  `day6.end-0.2`). `filmstrip.mjs` now makes its output name file-safe (a ':' in an anchor broke it on
  Windows). For a quick strip, render stills and join them with ffmpeg `xstack`.
- **ffmpeg `drawtext` crashes** (no fontconfig): make contact sheets without text, or label them in Remotion.
- **Rendering speed:** render on the GPU. `remotion.config.ts` uses `angle` with concurrency 12, which is
  6.6x faster than software drawing (the 10-minute EP02 takes ~14 min).
- **VoxCPM2 on the 8 GB RTX 3070:**
  - close VoiceStudio first, since only one TTS model fits;
  - keep context at 1024 and KV blocks at 32;
  - exit code 3221225477 means the KV cache ran out;
  - `OSError: The paging file is too small (os error 1455)` while loading the model means Windows ran out of
    commit memory (RAM plus page file; 16 GB RAM, 16 GB page file). No takes are lost. Close heavy apps
    (Chrome tabs, Photos) and re-run, which resumes. Check first with `Get-CimInstance
    Win32_OperatingSystem` (`FreeVirtualMemory`); keep about 8 GB free. Hit on the first EP03 voice run
    (2026-12-05).

## House rules

- **Document as you go, without being asked.** Every improvement, change, upgrade or lesson is written into
  the repo's `.md` files in the same piece of work: `references/lessons-learned.md` (corrections and mistakes),
  `HANDOFF.md` (engine notes), the matching reference doc, `references/project-history.md` (milestones and next
  steps) and `SKILL.md` (workflow/tools). A topic with no home gets a new file in `references/`. This repo is the
  skill: anything left only in chat is lost.
- Keep the user's personal details (name, email) out of anything sent to outside services and out of
  published files.
- No model names in commit messages and no Co-Authored-By lines.
- Commit and push finished work to `main`.
- Update `HANDOFF.md` and the reference docs whenever the engine or the rules change.
