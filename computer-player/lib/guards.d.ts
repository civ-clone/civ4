import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How many guards a city has before it sends anybody away to found another: one to stay and one to go with them. */
export declare const GUARDS_TO_SETTLE = 2;
/** Whether `unit` can hold a tile on land: those who explore are no match for anybody who'd come for it. */
export declare const isGuard: (unit: Unit) => boolean;
/** `player`'s guards on `tile`. */
export declare const guardsOn: (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>
) => Unit[];
/** Whether anybody of `player`'s on `tile` is there to found a city. */
export declare const hasFounders: (
  tile: Tile,
  player: Player,
  { units }: Pick<Game, 'units'>
) => boolean;
/** Whether `city` has, or is getting ready, somebody who'll leave it to found another. */
export declare const sendsFounders: (
  city: City,
  game: Pick<Game, 'cityBuilds' | 'units'>
) => boolean;
/** Whether `player` has ever seen `tile`. */
export declare const knows: (
  player: Player,
  tile: Tile,
  { playerWorlds }: Pick<Game, 'playerWorlds'>
) => boolean;
/** How near an enemy is, in tiles, to be on somebody before they can get away. */
export declare const DANGER_WITHIN = 2;
/** Whoever `player` can see near `tile` that could fall on it. */
export declare const threatsTo: (
  tile: Tile,
  player: Player,
  game: Game
) => Unit[];
/** Whether an enemy `player` knows of is near `tile`, with nobody there to hold it: no place to send anybody to work. */
export declare const isDangerous: (
  tile: Tile,
  player: Player,
  game: Game
) => boolean;
