import type { Room } from "./kit";
import { apartment } from "./apartment";
import { bedroom } from "./bedroom";
import { boardroom } from "./boardroom";
import { diner } from "./diner";
import { lobby } from "./lobby";
import { office } from "./office";
import { street } from "./street";
import { terrace } from "./terrace";
import { train } from "./train";

/** Every 3D room an episode scene can use (`stage3d.room`). Add new builders here. */
export const ROOMS: Record<string, Room> = { apartment, bedroom, boardroom, diner, lobby, office, street, terrace, train };
