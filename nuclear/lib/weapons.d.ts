import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether anybody has carried out the Manhattan Project: then everybody may make nuclear weapons, and shelter from them. */
export declare const areKnown: (game: Pick<Game, 'extension'>) => boolean;
/** How far about it `unit` lays waste, or nothing for one that isn't a nuclear weapon. */
export declare const blastOf: (unit: Unit) => number | null;
/** Every tile no more than `range` from `tile`, whichever way, and `tile` itself. */
export declare const blastTiles: (tile: Tile, range: number) => Tile[];
type WarGame = Pick<Game, 'interactions' | 'playerWorlds' | 'rules' | 'units'>;
/** Everybody else who has land or units where `unit` lays waste over `tile`. */
export declare const victimsAt: (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'rules' | 'units'>
) => Player[];
/** Whether `player` is at war with `other`: not only with no peace between them, as there is with somebody unmet. */
export declare const isAtWarWith: (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
) => boolean;
/**
 * Whether `unit` may be sent at `tile`, somewhere its player knows of: there's somebody there to be hit, and its player is
 *  at war with all of them. It goes by what they know of: who's on a tile nearby they've never seen isn't given away. The
 *  original lets one be wasted on nobody, too.
 */
export declare const mayStrike: (
  unit: Unit,
  tile: Tile,
  game: WarGame
) => boolean;
/** Everywhere `unit` may be sent now. */
export declare const strikeTargets: (
  unit: Unit,
  game: WarGame & Pick<Game, 'cities' | 'players'>
) => Tile[];
/** How many nuclear weapons in a hundred the best defence any of `victims` has would stop, if none of them got past it. */
export declare const defenceOf: (
  victims: Player[],
  game: Pick<Game, 'extension'>
) => number;
/** How likely one of `unit`'s is to be stopped by the best defence any of `victims` has, in percent. */
export declare const chanceOfStopping: (
  unit: Unit,
  victims: Player[],
  game: Pick<Game, 'extension'>
) => number;
export {};
