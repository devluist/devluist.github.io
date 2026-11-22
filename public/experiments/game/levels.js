import { PALETTE } from '/palette.js';

const ground = 450;
const pickup = (x, y = ground - 45) => ({ x, y });
const enemy = (x, type = 'bug') => ({ x, y: ground - 34, type });
const platform = (x, y, w = 150) => ({ x, y, w, h: 20 });
const sign = (x) => ({ x });
// `room`: a goal door that still opens a room (instead of dropping a reward).
const door = (x, kind, goal = false, room = false) => ({ x, kind, goal, room });
const feature = (x) => ({ x });
const crate = (x, kind) => ({ x, kind });
const task = (x, kind) => ({ x, kind });
// `route`: x positions where a bot should jump on the way to the item (humans just play).
const research = (x, kind, y, route = []) => ({ x, kind, y, route });
const theme = (accent = PALETTE.gold) => ['#0a1628', '#2b4c72', accent];

// `events: true` chapters are driven by player actions (doors, features, boss),
// not by walking distance. Their story cues use `on` instead of `at`.
export const LEVELS = [
  {
    id: 'paths', length: 2400, theme: theme(), required: 0, events: true,
    signs: [], pickups: [], enemies: [], platforms: [],
    doors: [door(480, 'java'), door(1060, 'php'), door(1640, 'ruby'), door(1920, 'python', true)],
    php: { door: 1 }
  },
  {
    id: 'hire', length: 1900, theme: theme(PALETTE.amber), required: 0, events: true,
    signs: [], pickups: [], enemies: [],
    // Research sits up high: a short staircase of ledges (each step within one jump) instead of a long empty walk.
    platforms: [
      platform(580, 360, 130), platform(740, 270, 130),
      platform(1000, 360, 130), platform(1160, 270, 130), platform(1320, 190, 150),
      platform(1560, 350, 150)
    ],
    research: [research(790, 'need', 270 - 64, [560, 720]), research(1375, 'reach', 190 - 64, [980, 1140, 1300]), research(1610, 'gap', 350 - 64, [1540])],
    builder: { x: 300 }
  },
  {
    // Blocking tasks freeze you while they wait. The EVENT LOOP pickup turns X into "fire and keep walking".
    // Then three middleware planks (each does one job) are laid in order to cross the gap, and the data
    // shapes (accommodation, transport, restaurants) end the street at the MongoDB shelf.
    id: 'softour', length: 3500, theme: theme(), required: 0, events: true,
    signs: [], pickups: [], enemies: [], platforms: [],
    tasks: [task(560, 'query'), task(900, 'file'), task(1240, 'email')],
    loop: { x: 1520 },
    asyncTasks: [task(1800, 'query'), task(2000, 'file'), task(2200, 'email')],
    gap: { x: 2460, w: 360 },
    planks: ['AUTH', 'VALIDATE', 'HANDLER'],
    shelf: { x: 2920 }
  },
  {
    // Frameworks fall from a "JS Fatigue" cloud; each one carried slows you down (X drops the last).
    // Two doors follow: the servers (default password + ransom) and the Friday relay.
    id: 'production', length: 3300, theme: theme(PALETTE.amber), required: 0, events: true,
    signs: [], pickups: [], enemies: [], platforms: [],
    cloud: { x: 560, w: 700 },
    crates: [crate(640, 'react'), crate(790, 'vue'), crate(940, 'angular'), crate(1090, 'jquery'), crate(1240, 'svelte')],
    ecosystem: ['REDUX', 'SAGA', 'ROUTER', 'FORMS', 'TABLES', 'ADMIN'],
    doors: [door(2050, 'servers'), door(2650, 'friday', true, true)]
  },
  {
    id: 'scope', length: 2700, theme: theme(PALETTE.amber), required: 0, boss: true, events: true,
    signs: [], pickups: [], enemies: [], platforms: [platform(700, 340, 170), platform(1340, 340, 170)],
    features: [feature(560), feature(900), feature(1220), feature(1560)]
  },
  {
    // Teammates sleep in other time zones. Ping first (nobody answers), collect the three handoff pieces,
    // then send the note at the terminal: a vague note builds the bridge crooked, a clear one builds it right.
    id: 'async', length: 3300, theme: theme(), required: 0, events: true,
    signs: [], pickups: [], enemies: [], platforms: [],
    slack: { x: 520 },
    notes: ['what', 'why', 'done'].map((kind, i) => ({ x: 900 + i * 240, kind })),
    terminal: { x: 1640 },
    gap: { x: 1880, w: 360 },
    zones: ['india', 'egypt', 'europe', 'uruguay', 'nigeria'],
    daily: { x: 2760 }
  },
  {
    // An AI companion generates a bridge. Context before generating means less slop; review finds the rest,
    // regenerate fixes it, and only the player commits. Then YesLawyer (RAG) and Ubiko (listing text, room restyle).
    id: 'ai', length: 4300, theme: theme(), required: 0, events: true,
    signs: [], pickups: [], enemies: [], platforms: [],
    context: ['goal', 'constraints', 'examples'].map((kind, i) => ({ x: 760 + i * 150, kind })),
    gaps: [{ x: 1250, w: 400 }, { x: 3050, w: 300, labels: ['API', 'MIGRATION', 'TESTS'], sensitive: 1 }],
    rag: { x: 1900 },
    zoneB: 2400,
    rules: { x: 2700 },
    ubiko: { x: 3550 }
  }
];
