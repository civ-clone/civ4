import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether a vassal of `master`'s may go free of them: they've lost too much while they served, or are half as great themselves. */
export declare const mayRevolt: (player: Player, game: Game) => boolean;
/**
 * Whether `player`'s leader would sooner serve `master` than stand alone, or go on serving them: if it's weak beside everybody, and
 *  beside them, and not near to having the world for itself. Giving in, it goes by how the war has gone. Otherwise it has to
 *  think well enough of them, more so the less it has to fear from its neighbours.
 */
export declare const wouldServe: (
  player: Player,
  master: Player,
  game: Game
) => boolean;
/** Whether `player`'s leader has had enough of a war with `other` to give in to them. */
export declare const wouldSurrender: (
  player: Player,
  other: Player,
  game: Game
) => boolean;
/** Whether a computer player takes somebody it's beating as its vassal, rather than finish them: not for a last city. Ours. */
export declare const wouldTakeIn: (player: Player, game: Game) => boolean;
/** Whether `player` is done with serving whoever they serve. Who gave in has to be able to, and who didn't has to want to. */
export declare const wouldLeave: (player: Player, game: Game) => boolean;
