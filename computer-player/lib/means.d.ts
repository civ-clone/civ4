import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What `player`'s cities make of commerce in a turn, before it's shared out. */
export declare const commerceOf: (player: Player, { cities }: Game) => number;
/** All `player` pays in a turn. */
export declare const costOf: (player: Player, game: Game) => number;
/** What share of their commerce `player` has over once they've paid for everything: 0 for none, or less than enough. */
export declare const spareShare: (player: Player, game: Game) => number;
