import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
/** How much of `advance` barbarians learn in a turn, in percent, by how many of the civilizations know it: none until enough do. */
export declare const barbarianLearning: (
  advance: typeof Advance,
  {
    playerResearch,
    players,
    rules,
  }: Pick<Game, 'playerResearch' | 'players' | 'rules'>
) => number;
export default barbarianLearning;
