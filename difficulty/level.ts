import { DifficultyEntry, difficulties } from '../tables/difficulties';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { Noble } from './Difficulties';

/**
 * What the game's level changes. A game with none set is at Noble, where nobody has the better of it, and one beyond the
 *  last, from another rule set's level, plays as the last.
 */
export const levelNumbers = (
  gameDifficultyRegistry: GameDifficultyRegistry
): DifficultyEntry =>
  difficulties[
    Math.min(
      (gameDifficultyRegistry.get() ?? Noble).level(),
      difficulties.length - 1
    )
  ];

export default levelNumbers;
