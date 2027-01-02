import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Why somebody is no longer a vassal: they're strong enough not to be, they'd rather not be, or whoever they served is gone. */
export type FreedBy = 'revolt' | 'choice' | 'end';
/**
 * Whether `player` could come to serve `master`, were they willing. Nobody serves somebody who serves somebody else, and a
 *  person serves nobody.
 */
export declare const mayServe: (
  player: Player,
  master: Player,
  game: Game
) => boolean;
/** `player` joins whoever they serve in every war they're in, with those they'd not met too, and is at peace with everybody else. */
export declare const followMaster: (player: Player, game: Game) => void;
/** `player` is their own again. They go on with whatever wars they're in. */
export declare const setFree: (
  player: Player,
  why: FreedBy,
  game: Game
) => void;
/**
 * `player` serves `master` from now on: having given in to them if the two were at war, which is over, and otherwise for
 *  their protection. Says whether it could be.
 */
export declare const serve: (
  player: Player,
  master: Player,
  game: Game
) => boolean;
