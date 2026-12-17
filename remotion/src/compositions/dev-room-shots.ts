import type { RoomShot } from "./DevRooms";

/** the shots the Dev-Rooms composition shows, one per frame: edit freely while building a set */
export const ROOM_SHOTS: RoomShot[] = [
  // 0-5 the flat, dressed for EP06
  { room: "apartment", opts: { ep6: 1, tod: "day", mugP: 1, mugT: 1 }, from: [-60, 260, 60], to: [-300, 190, 620], fov: 56, actors: [{ look: "pip", age: 8, x: -122, z: 615, yaw: -90, pose: "sitTable", seatY: 86, expr: "neutral" }, { look: "theoWork", age: 52, x: -478, z: 615, yaw: 90, pose: "sitTable", seatY: 86, expr: "sleep" }] },
  { room: "apartment", opts: { ep6: 1, tod: "day", marks: 8 }, from: [-300, 220, 300], to: [-750, 200, 150], fov: 50, actors: [{ look: "pip", age: 12, x: -712, z: 210, yaw: 90, pose: "stand" }] },
  { room: "apartment", opts: { ep6: 1, tod: "night", cake: 1, flames: 1, top30: 1 }, from: [180, 280, 120], to: [-300, 170, 615], fov: 50, actors: [{ look: "pip", age: 30, x: -122, z: 615, yaw: -90, pose: "sitTable", seatY: 86 }, { look: "theo", age: 30, x: -478, z: 615, yaw: 90, pose: "sitTable", seatY: 86, expr: "happy" }] },
  { room: "apartment", opts: { ep6: 1, tod: "day", capHook: 1, keysHook: 1 }, from: [200, 260, 200], to: [750, 230, 330], fov: 56 },
  { room: "apartment", opts: { ep6: 1, tod: "day", sofaBed: 1, duffel: 1 }, from: [-300, 300, 160], to: [420, 120, 700], fov: 60 },
  { room: "apartment", opts: { ep6: 1, tod: "day", relics: 1, glasses: 1, lease: 1, letter: 1, shakers: 1 }, from: [-300, 330, 380], to: [-300, 150, 615], fov: 52 },
  // 6-8 the sea house
  { room: "seahouse", opts: { tod: "morning", marks: 2, sleeper: 1, bag: 1 }, from: [300, 290, 60], to: [-200, 150, 700], fov: 56, actors: [{ look: "pip", age: 6, x: -290, z: 640, yaw: 180, tilt: 74, bedY: 110, pose: "stand", headOnly: true }] },
  { room: "seahouse", opts: { tod: "day", marks: 9 }, from: [-200, 240, 260], to: [470, 210, 380], fov: 46, actors: [{ look: "pip", age: 7, x: 432, z: 360, yaw: -90, pose: "stand" }] },
  { room: "seahouse", opts: { tod: "dusk", receiver: 0, lamp: 1 }, from: [-100, 240, 500], to: [430, 200, 200], fov: 50, actors: [{ look: "pip", age: 6, x: 395, z: 210, yaw: -60, pose: "stand" }] },
  // 9-10 the step
  { room: "seastep", opts: { tod: "day" }, from: [420, 260, -680], to: [0, 180, -40], fov: 56, actors: [{ look: "pip", age: 6, x: 0, z: -56, yaw: 180, pose: "sitTable", seatY: 58 }] },
  { room: "seastep", opts: { tod: "dusk" }, from: [-200, 330, 300], to: [60, 60, -900], fov: 56, actors: [{ look: "pip", age: 6, x: 0, z: -56, yaw: 180, pose: "sitTable", seatY: 58 }] },
  // 11 the coast road
  { room: "coast", opts: { carZ: 900 }, from: [260, 420, -500], to: [-260, 120, 2400], fov: 56 },
  // 12-13 school
  { room: "school", opts: {}, from: [160, 200, -620], to: [40, 190, 40], fov: 48, actors: [{ look: "pip", age: 6, x: 31, z: 60, yaw: 180, pose: "stand", expr: "shock" }, { look: "theoBoy", age: 6, x: 186, z: 70, yaw: 200, pose: "stand" }] },
  { room: "school", opts: { wash: 1 }, from: [-100, 180, -520], to: [60, 190, 40], fov: 48, actors: [{ look: "pip", age: 6, x: 31, z: 60, yaw: 180, pose: "stand" }, { look: "paperBoy", age: 6, x: 186, z: 70, yaw: 200, pose: "stand" }] },
  // 14-15 clinic
  { room: "clinic", opts: { tube: 1 }, from: [-260, 290, 60], to: [60, 190, 680], fov: 54, actors: [{ look: "doctor", x: 80, z: 826, yaw: 180, pose: "sitTable", seatY: 86 }, { look: "pip", age: 27, x: 90, z: 520, yaw: 0, pose: "sitTable", seatY: 86 }] },
  { room: "clinic", opts: { tube: 1, sheet: 1 }, from: [30, 300, 470], to: [40, 160, 690], fov: 50 },
  // 16-17 shop
  { room: "shop", opts: {}, from: [-330, 290, 260], to: [60, 220, 720], fov: 56, actors: [{ look: "shopkeeper", x: 40, z: 810, yaw: 180, pose: "stand", expr: "suspicious" }, { look: "pip", age: 17, x: 10, z: 560, yaw: 0, pose: "stand" }] },
  { room: "shop", opts: { bottle: 1, card: 1 }, from: [10, 320, 470], to: [40, 200, 690], fov: 46 },
  // 18-19 okafor
  { room: "okafor", opts: { lamp: 1 }, from: [20, 300, 60], to: [0, 190, 600], fov: 60, actors: [{ look: "neighbor", x: 190, z: 570, yaw: -90, pose: "sitTable", seatY: 86 }, { look: "pip", age: 9, x: -170, z: 570, yaw: 90, pose: "sitTable", seatY: 86 }, { look: "doctor", x: -230, z: 1330, yaw: 0, ground: -150, pose: "stand" }] },
  { room: "okafor", opts: { lamp: 1 }, from: [0, 290, 420], to: [130, 300, 890], fov: 44 },
];
