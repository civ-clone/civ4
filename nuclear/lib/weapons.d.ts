import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
export declare const areAllowed: (game: Pick<Game, 'extension'>) => boolean;
/** How far about it `unit` lays waste, or nothing for one that isn't a nuclear weapon. */
export declare const blastOf: (unit: Unit) => number | null;
/** Every tile no more than `range` from `tile`, whichever way, and `tile` itself. */
export declare const blastTiles: (tile: Tile, range: number) => Tile[];
/** Everybody but `unit`'s player who has land, or soldiers that player knows of, where `unit` would lay waste over `tile`. */
export declare const victimsAt: (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'rules' | 'units'>
) => Player[];
/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. The original lets one be wasted on nobody, too.
 */
export declare const mayStrike: (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'playerWorlds' | 'rules' | 'units'>
) => boolean;
/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
export declare const chanceOfStopping: (
  unit: Unit,
  victims: Player[],
  game: Pick<Game, 'extension'>
) => number;
