import type { Room } from "./kit";
import { bedroom } from "./bedroom";
import { office } from "./office";
import { street } from "./street";
import { terrace } from "./terrace";

/** Every 3D room an episode scene can use (`stage3d.room`). Add new builders here. */
export const ROOMS: Record<string, Room> = { bedroom, office, street, terrace };
