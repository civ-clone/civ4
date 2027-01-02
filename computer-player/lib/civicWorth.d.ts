import { CivicEntry } from '../../tables/civics';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * What `civic` would do for `player` a turn, in about as much as a point of commerce is worth: what the table says it
 *  gives, by what they have for it to work on, less what it costs. Hurrying is worth nothing, as they don't. Ours, not how the original's decide.
 */
export declare const civicWorth: (
  player: Player,
  civic: CivicEntry,
  game: Game
) => number;
export default civicWorth;
