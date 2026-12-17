import type { Room } from "./kit";
import { apartment } from "./apartment";
import { avenue } from "./avenue";
import { bedroom } from "./bedroom";
import { boardroom } from "./boardroom";
import { diner } from "./diner";
import { landing } from "./landing";
import { lobby } from "./lobby";
import { office } from "./office";
import { clinic, okafor, school, shop } from "./places";
import { coast, seahouse, seastep } from "./seaside";
import { station } from "./station";
import { street } from "./street";
import { terrace } from "./terrace";
import { train } from "./train";

/** Every 3D room an episode scene can use (`stage3d.room`). Add new builders here. */
export const ROOMS: Record<string, Room> = {
  apartment, avenue, bedroom, boardroom, clinic, coast, diner, landing, lobby, office, okafor, school, seahouse, seastep, shop, station, street, terrace, train,
};
