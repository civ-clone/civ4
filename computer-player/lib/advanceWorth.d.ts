import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * How keen `player` is to learn `AdvanceType` next: by what the table says it's good for and what their leader cares
 *  about, what it brings, whom it lets them trade with, and, above all at first, whether their Workers have something new to do with it. Less for
 *  what costs more. Ours, not how the original's decide.
 */
export declare const advanceWorth: (
  AdvanceType: typeof Advance,
  player: Player,
  game: Game
) => number;
/** How much more of a scholar's an advance is than a soldier's. */
export declare const learningWorth: (AdvanceType: typeof Advance) => number;
