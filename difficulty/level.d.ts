import { DifficultyEntry } from '../tables/difficulties';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
/**
 * What the game's level changes. A game with none set is at Noble, where nobody has the better of it, and one beyond the
 *  last, from another rule set's level, plays as the last.
 */
export declare const levelNumbers: (
  gameDifficultyRegistry: GameDifficultyRegistry
) => DifficultyEntry;
export default levelNumbers;
