import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
type FortGame = Pick<Game, 'cities' | 'tileImprovements'>;
/** What `tile`'s improvement gives `player`'s units defending it, in percent. */
export declare const builtDefence: (
  tile: Tile,
  player: Player,
  game: Pick<FortGame, 'tileImprovements'>
) => number;
/** Whether `tile` has a city, or a Fort, which is as good as one to `player`'s units. */
export declare const isCityTo: (
  tile: Tile,
  player: Player,
  game: FortGame
) => boolean;
export {};
