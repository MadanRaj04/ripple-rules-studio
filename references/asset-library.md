# Asset library: look here before you draw anything

**Rule (the user, 2026-12-17): reuse the models we already have.** EP06 got a poor laptop drawn from scratch while a good one was
sitting in `furniture.tsx`. Before you draw a prop, a room or a figure:

1. search this page, then `grep -rn "<thing>" remotion/src/stage3d remotion/src/world remotion/src/overlays`;
2. use what is there. If it lacks something (a page on the screen, a lid that closes), add an OPTIONAL argument to the shared model, so
   the finished episodes keep their look;
3. only if nothing fits, build it at real size in the shared file (never inside one room), and add a line here.

All 3D pieces: 200 units = 1 m. An adult is 356 units tall.

## 3D furniture (`remotion/src/stage3d/rooms/furniture.tsx`)

| Model | What it is | Use |
|---|---|---|
| `laptop` | base with a keyboard and trackpad, a lid leaning back, a logo, a lit or dead screen | `laptop(x, tableTop, z, faces, off, screen?, page?)`. `page` puts a real window on the screen: `{ id, node, bar? }`, 111 x 69, **no background painted in it** |
| `laptopItems` | the same laptop as two items, base and lid | whenever somebody types: the hands go over the base and behind the lid |
| `chair` | seat and backrest, sits at `seatY 86` | `chair(x, z, faces, colour, backTop?)` |
| `table` | top and legs as one item, knees go under it | people with their hands on it get `onTable: <its height>` (see "Hands") |
| `mug` | mug with a handle, optional sticky note | `mug(x, tableTop, z, colour, noteSide?)` |
| `plant`, `pendant`, `ceilingLight`, `glowAt` | potted plant, hanging lamp, light panel, lamp halo | dressing for any interior |
| `rainOnGlass`, `rainVolume` | rain running down a pane, rain falling in a box | any window, any street |

## 3D props for close shots (`rooms/props.tsx`)

| Model | What it is |
|---|---|
| `car` | a hatchback or saloon with glass, arches, round wheels, lights and plates; `axis: "x"` turns it to cross the view, `tidy: true` in new work (clean seams) |
| `bus` | a 12 m city bus with a lit route display |
| `lamppost` | a 5 m street lamp, off or on |
| `suitcase` + `suitcaseHandle` | a wheeled case whose telescopic handle a hand can hold (`anchor: "suitHandle"`) |
| `holdall` | a big soft bag with its strap standing up |
| `capProp`, `capObj` (`flat6.tsx`) | Theo's cap: tumbling in the air, or on a hook or a table |
| `keysSvg`, `footballSvg` | a bunch of house keys (lay it on a surface with `plane`), a spinning football |
| `solid`, `cylinder`, `plane`, `face`, `decal` (`decal.tsx`) | the building kit: solids, round things, drawings and writing laid on a surface |

## Hands and what they hold (`stage3d/hold3d.tsx`, `actor3d.tsx`)

**Hands are plain round circles. Never draw fingers or a thumb** (the user: "the fingers look scary").

| Thing | How |
|---|---|
| phone | `carry: [{ kind: "phone", hand }]` with pose `phoneRead` (reading), `phoneEar` or `sitPhone` (at the ear) |
| wall phone's receiver | `carry: [{ kind: "receiver", hand }]` plus a `hold` near the ear |
| pen, pencil | `carry: [{ kind: "pen", hand }]` plus `hold: { pen: true, at: <the point on the paper>, other: <the steadying hand> }` |
| butter dish, cap | `carry: [{ kind: "butter" }]`, `carry: [{ kind: "cap" }]` |
| typing | `grip` at the keys plus `typing: {}` and `onTable` |

## Rooms (`stage3d/rooms/`, one builder each, marks and options in each file's header)

`apartment` (the flat; `ep6: 1` = Pip and Theo's home with the kitchen table, options in `flat6.tsx`), `bedroom`, `landing`, `office`,
`boardroom`, `lobby`, `diner`, `train`, `street` (night high street, tram, bus), `terrace` (brick houses), `avenue` (daytime terraces and
shops; `tee: 1` ends it in T-junctions with houses across, `crossX` sends a car along the cross street: use it whenever a shot looks down the street), `station`, `school` (railings), `clinic`, `shop`, `okafor` (Mrs. Okafor's kitchen), `seahouse`, `seastep`, `coast`.
Sky: `starDome` (`sky.tsx`). See them all in Studio: `Dev-Rooms`.

## People

`remotion/src/character/looks.ts` (cast), `rig.ts` (poses), `age` on a 3D actor for any age from six to the fifties. Views: `Dev-AgeSheet`,
`Dev-AgeSheet-Seated`, `Dev-HairViews`.

## Boards and overlays

`src/overlays/`: `Overlays.tsx` (titles, labels, cards, `timeTag`, the old-photo frame), `Age.tsx` (EP06 boards), `Rift.tsx` (EP05),
`Memory.tsx` (EP04), `DiegeticUI.tsx` (speech bubbles, fact cards). The list of types is in `episode-format.md`. Views: `Dev-Boards`.

## Known doubles (don't copy these)

`office.tsx` has its own older `chair` and `laptop`, and `bedroom.tsx` its own `mower`. They belong to finished episodes: leave them, and use the
shared ones in anything new.
