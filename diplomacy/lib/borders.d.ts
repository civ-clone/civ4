import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` and `other` have opened their borders to each other, and so trade, if they aren't at war. */
export declare const haveOpenBorders: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension' | 'interactions'>
) => boolean;
/** Whether `player` has learnt how borders are opened: one of the two has to have. */
export declare const knowsOpenBorders: (
  player: Player,
  { playerResearch }: Pick<Game, 'playerResearch'>
) => boolean;
export default haveOpenBorders;
