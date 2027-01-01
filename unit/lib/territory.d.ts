import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether nobody can tell whose `unit` is, so that nothing it does, or that's done to it, is war. */
export declare const hidesNationality: (unit: Unit) => boolean;
/** Whether `unit` goes where it likes: spies, and ships that are let by. */
export declare const goesAnywhere: (unit: Unit) => boolean;
/** Whose land `tile` is, if `unit`'s player is at peace with them and they'd know it was there. To damage it is to declare war. */
export declare const peacefulHolder: (
  unit: Unit,
  tile: Tile,
  { interactions }: Pick<Game, 'interactions'>
) => Player | null;
/** The same, but nobody for those who go where they like: to go there, unless it's let in, is to declare war. */
export declare const partnerOn: (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions'>
) => Player | null;
/** The same again, but nobody where they've let `unit` in. */
export declare const landPartnerOn: (
  unit: Unit,
  tile: Tile,
  game: Pick<Game, 'interactions' | 'rules'>
) => Player | null;
/** Whether `tile` is the land of somebody `player` is at war with. */
export declare const isEnemyLand: (
  tile: Tile,
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
) => boolean;
