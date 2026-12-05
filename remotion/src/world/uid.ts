import { useId } from "react";

/** A suffix that makes an SVG id unique to one mounted copy of a component.
 *  Studio keeps neighbouring scenes mounted (premounted, hidden) while you scrub. Two copies of a set
 *  share every fixed id ("kWall", "kTile", ...), `url(#kWall)` resolves to the first copy in the page,
 *  and when that copy sits in a hidden scene the browser paints nothing: the kitchen's wall and tiles
 *  vanished in Studio while a render (one scene at a time) looked fine. Every <defs> id carries this. */
export const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");
