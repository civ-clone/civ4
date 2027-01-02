import { Agreement } from '@civ-clone/core-agreement/Agreement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** What `player` and `other` have running between them. */
export declare const sharedBy: (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension'>
) => Agreement[];
/** `player` has nothing more to do with `other`, who'll remember it. */
export declare const stopTrading: (
  player: Player,
  other: Player,
  game: Game
) => void;
export default stopTrading;
