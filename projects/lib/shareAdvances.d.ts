import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
type ShareGame = Pick<
  Game,
  | 'advances'
  | 'extension'
  | 'interactions'
  | 'playerResearch'
  | 'players'
  | 'rules'
>;
/** What the Internet would bring `player` now. */
export declare const wouldLearn: (
  player: Player,
  game: ShareGame
) => (typeof Advance)[];
/** Gives whoever has the Internet what enough others they've met know. */
export declare const shareAdvance: (
  AdvanceType: typeof Advance,
  game: ShareGame
) => void;
/** The same of all there is to know, for as long as anybody has it. */
export declare const shareEverything: (game: ShareGame) => void;
export {};
