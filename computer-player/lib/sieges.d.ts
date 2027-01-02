import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** The fewest who go for a city that's held. */
export declare const FEWEST = 3;
/** How many turns they gather for a city before they look for another to go for. */
export declare const GATHERING = 30;
/**
 * And how many outside the city, once the walls are down and all of them are there, before they fall on it with no more
 *  than an even chance. After twice as many they go back for more.
 */
export declare const LINGER = 5;
/** How many turns they wait there for the walls to come down, and for the slowest to get there with what brings them down. */
export declare const BATTERING = 15;
/** How long they look elsewhere first, or wait in camp, once they've given a city up. */
export declare const REST = 20;
/** How many tiles off a city may be, by the way there is to go, and still be one to go for. */
export declare const FARTHEST = 30;
/** How much of itself a soldier has left, or it rests first. */
export declare const FIT = 0.6;
/** How likely all of them together are to take a city, before they set out for it or fall on it. */
export declare const LIKELY = 0.75;
/** And once they've waited there, or the assault has begun. */
export declare const EVEN = 0.5;
/** The chance at which one of them goes on by itself with an assault that has begun. */
export declare const FAIR_CHANCE = 0.3;
/**
 * Who's going for which city: gathering in `camp`, one of their own, until they're enough, and then to `outside`, next to
 *  it, from where they fall on it together.
 */
export type Siege = {
  /** Those who have set out. Whoever's trained meanwhile gathers in camp, and follows only with others. */
  army: Set<Unit>;
  /** The turn the first of them got there. */
  arrived: number | null;
  /** Where those on their way were, and since when nobody has gone any further. */
  halted: {
    at: string;
    since: number;
  };
  camp: City;
  /** The turn by which the last who followed them should be there. */
  expected: number | null;
  /** When those in camp were last found to be too few: how many they were then. */
  judged: {
    turn: number;
    soldiers: number;
  } | null;
  /** The turn they set out. */
  left: number;
  /** The turn they last saw to what they do at the city, which is for all of them at once. */
  looked: number | null;
  /** The turn there was nothing left to wait for: the walls were down, or as good as, and all of them there. */
  open: number | null;
  outside: Tile | null;
  /** The turn they began to gather in camp. */
  since: number;
  /** The turn they last fell on the city. */
  stormed: number | null;
  target: City;
  /** The turn before which they don't set out again. */
  waits: number;
  /** How many of them set out. */
  strong: number;
  /** How many tiles it is from `camp` to `outside`, by the way they go. */
  way: number;
};
/** Everywhere `player` can walk to from `start`, whoever is in the way: up to a city of somebody else's, but no further. */
export declare const walkableFrom: (
  start: Tile,
  player: Player,
  game: Game
) => Set<Tile>;
/**
 * Whether `UnitType` is one of those who take cities: it's meant for attacking, if for other things too, as Axemen are, and
 *  not first of all for holding a city. More than `Attacker` has, which is for who attacks by themselves.
 */
export declare const isSoldierType: (UnitType: typeof Unit) => boolean;
/** Whether `unit` is one of them. */
export declare const isSoldier: (unit: Unit) => boolean;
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
/** The soldiers of `player`'s on `tile` that could go on from it. */
export declare const gatheredOn: (
  tile: Tile,
  player: Player,
  game: Game
) => Unit[];
/** Whether `unit` is out beside `target`, and not in a city of its own there. */
export declare const isBeside: (
  unit: Unit,
  target: City,
  game: Game
) => boolean;
/** And all of those beside `target`, wherever they came up to it. */
export declare const gatheredAround: (
  target: City,
  player: Player,
  game: Game
) => Unit[];
/** Whether `unit` can bring walls down. */
export declare const isBattery: (unit: Unit) => boolean;
/** Whether `target`'s walls still add much to its defence. */
export declare const hasWalls: (target: City, game: Game) => boolean;
/**
 * Whether `soldiers` of `player`'s are as likely as `chance` to take `target` between them: with its walls down first, if
 *  `isBattered` and there's somebody with them to do it.
 */
export declare const areEnough: (
  soldiers: Unit[],
  target: City,
  player: Player,
  game: Game,
  chance: number,
  isBattered?: boolean
) => boolean;
/** Whether those gathered in camp are enough to set out. Each of them asks, and it's no small sum: no fewer than were too few this turn will do. */
export declare const canSetOut: (
  siege: Siege,
  player: Player,
  game: Game
) => boolean;
/** Whether `player` could gather on `tile`: nobody else is on it, whether or not they could hold it. */
export declare const isFree: (
  tile: Tile,
  player: Player,
  game: Game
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
/** Whether `unit` is for the siege its player is about: a soldier, on the same land, whom nobody else needs. */
export declare const isForSiege: (unit: Unit, game: Game) => boolean;
/** All those gathered in camp set out for `outside`, `way` tiles off. */
export declare const setOut: (
  siege: Siege,
  [outside, way]: [Tile, number],
  player: Player,
  game: Game
) => void;
/** Those who set out and can still fight. */
export declare const armyOf: ({ army }: Siege, game: Game) => Unit[];
/** They go back for more, or for another city if there's one they haven't lately given up. */
export declare const giveUp: (siege: Siege, player: Player, game: Game) => void;
/** Whether there's nothing left to wait for at the city: `isBattered` is whether its walls are down. */
export declare const isReady: (
  siege: Siege,
  isBattered: boolean,
  game: Game
) => boolean;
/** Whether nothing will come of it: none of them is left, or too few on the way, they can't get there, or they're too few now that they have. */
export declare const isHopeless: (siege: Siege, game: Game) => boolean;
/** Whether `player` is already at war with who holds `siege`'s city, rather than only getting ready to be. */
export declare const isOpen: (
  { target }: Siege,
  player: Player,
  game: Game
) => boolean;
/** How many soldiers `player` wants for the siege it's about: as many again as hold the city, and some over, or more where those weren't enough. */
export declare const soldiersWanted: (player: Player, game: Game) => number;
/** And how many it has. */
export declare const soldiersOf: (player: Player, game: Game) => number;
/** Whether `UnitType` brings walls down. */
export declare const isBatteryType: (UnitType: typeof Unit) => boolean;
/** Whether those it has are short of what brings walls down, and what wears down many at once. */
export declare const wantsEngines: (player: Player, game: Game) => boolean;
