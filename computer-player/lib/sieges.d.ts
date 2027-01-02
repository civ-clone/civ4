import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** The fewest who go for a city that's held. */
export declare const FEWEST = 3;
/** How many turns they wait for more, once there are as many of them as of those who hold it and one more. */
export declare const PATIENCE = 12;
/** And how many outside the city, before they give it up and go back for more. */
export declare const LINGER = 5;
/** And how many turns after they get there they no longer wait for the walls to come down. */
export declare const BATTERING = 15;
/** How long they look elsewhere first, once they've given a city up. */
export declare const REST = 20;
/** How much of itself a soldier has left, or it rests first. */
export declare const FIT = 0.6;
/**
 * Who's going for which city: gathering in `camp`, one of their own, until they're enough, and then to `outside`, next to
 *  it, from where they fall on it together.
 */
export type Siege = {
  /** The turn the first of them got there. */
  arrived: number | null;
  camp: City;
  /** The turn they set out. */
  left: number;
  outside: Tile | null;
  /** When they were last found to be too few: how many they were then, and against how many. */
  short: {
    turn: number;
    soldiers: number;
    others: number;
  } | null;
  /** The turn they began to gather in camp, or the last of them so far got to the city. */
  since: number;
  target: City;
  /** Who of them has got there. */
  there: WeakSet<Unit>;
  /** The turn before which they don't set out again, after they couldn't get there. */
  waits: number;
  /** How many tiles it is from `camp` to `outside`, by the way they go. */
  way: number;
  /** The turn they last fell on the city. */
  stormed: number | null;
};
/** Everywhere that can be walked to from `start`, whoever is in the way. */
export declare const walkableFrom: (start: Tile, game: Game) => Set<Tile>;
/** Whether `unit` is one of those who take cities. */
export declare const isSoldier: (
  unit: Unit,
  { rules }: Pick<Game, 'rules'>
) => boolean;
/** Whether `unit` is well enough to go, and can be spared from the city it's in. */
export declare const canGo: (unit: Unit, game: Game) => boolean;
/** Those who hold `tile` against `player`. */
export declare const holding: (
  tile: Tile,
  player: Player,
  game: Game
) => Unit[];
/** Whoever `player` can see on `tile` and is free to attack: nobody, if anybody there is at peace with them. */
export declare const foesOn: (tile: Tile, player: Player, game: Game) => Unit[];
/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
export declare const chanceAgainst: (
  unit: Unit,
  others: Unit[],
  game: Game
) => number;
/** The soldiers of `player`'s on `tile` that could go on from it. */
export declare const gatheredOn: (
  tile: Tile,
  player: Player,
  game: Game
) => Unit[];
/** And all of those beside `target`, wherever they came up to it. */
export declare const gatheredAround: (
  target: City,
  player: Player,
  game: Game
) => Unit[];
/** Whether `soldiers` of `player`'s are enough to take `siege`'s city: one of them is likely to win for each who holds it. */
export declare const areEnough: (
  soldiers: Unit[],
  siege: Siege,
  player: Player,
  game: Game,
  patience?: number
) => boolean;
/**
 * Where beside `target` to gather, and how far it is there: on a hill or in a wood if there is one, and as near to `from`
 *  as may be, by the way there is to go.
 */
export declare const outsideOf: (
  target: City,
  from: Tile,
  player: Player,
  game: Game
) => [outside: Tile, way: number] | null;
/** The siege `player` is about, or null: looked at again each turn, and kept to while it can be. */
export declare const siegeOf: (player: Player, game: Game) => Siege | null;
/** They set out for `outside`, `way` tiles off. */
export declare const setOut: (
  siege: Siege,
  [outside, way]: [Tile, number],
  game: Game
) => void;
/** `unit` is beside the city: what they wait for, they wait for from when the last of them got there. */
export declare const arrive: (siege: Siege, unit: Unit, game: Game) => void;
/** They go back for more, or for another city if there's one they haven't lately given up. */
export declare const giveUp: (siege: Siege, player: Player, game: Game) => void;
/** Whether they've been longer on the way, or at the city, than they ever should be. */
export declare const isOverlong: (
  { arrived, left, way }: Siege,
  game: Game
) => boolean;
/** Whether nobody else has come for so long that nobody will: the slowest take about twice as long as the quickest. */
export declare const isForlorn: ({ since, way }: Siege, game: Game) => boolean;
/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
export declare const isOpen: (
  { target }: Siege,
  player: Player,
  game: Game
) => boolean;
/** Whether those who build `UnitType` want it for a siege, rather than to hold what they have. */
export declare const isSoldierType: (
  UnitType: typeof Unit,
  { rules }: Pick<Game, 'rules'>
) => boolean;
/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over. */
export declare const soldiersWanted: (player: Player, game: Game) => number;
/** And how many it has that could walk there, hurt or not, or is training. */
export declare const soldiersOf: (player: Player, game: Game) => number;
