import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** What makes one that goes only so far worth sending, by `harmAt`: about a city of eight's worth. */
export declare const WORTH_SENDING = 100;
/**
 * How much more harm than good one would do over `tile`, for `player` to send it: to its enemies' soldiers, cities and
 *  land, against its own and anybody else's. How each counts follows how the original goes about it.
 */
export declare const harmAt: (
  tile: Tile,
  range: number,
  player: Player,
  game: Game
) => number;
/**
 * Where `unit`'s player would send it now, if anywhere. One that goes anywhere is for the cities of an enemy its leader
 *  can't abide. One that doesn't is for whatever it would do enough harm to.
 */
export declare const targetFor: (unit: Unit, game: Game) => Tile | null;
/** Whether `item`, which a city makes, is a nuclear weapon. */
export declare const isNuclear: (item: unknown) => boolean;
/** Whether what `UnitType` is would be any use kept in `city`: nobody moves one far yet, so somebody's city has to be in reach. */
export declare const isOfUseIn: (
  city: City,
  UnitType: typeof Unit,
  game: Game
) => boolean;
