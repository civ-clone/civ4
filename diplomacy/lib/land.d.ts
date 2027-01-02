import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type LandGame = Pick<Game, 'cities' | 'landMasses'>;
/** Whether `player` and `other` have cities that can be marched to from each other's. */
export declare const shareLand: (
  player: Player,
  other: Player,
  game: LandGame
) => boolean;
/** How many tiles `player`'s cities could work, were they not `other`'s. */
export declare const landLostTo: (
  player: Player,
  other: Player,
  { cities }: Pick<Game, 'cities'>
) => number;
export {};
