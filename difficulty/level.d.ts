import { DifficultyEntry } from '../tables/difficulties';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Player from '@civ-clone/core-player/Player';
/**
 * What the game's level changes. A game with none set is at Noble, where nobody has the better of it, and one beyond the
 *  last, from another rule set's level, plays as the last.
 */
export declare const levelNumbers: (
  gameDifficultyRegistry: GameDifficultyRegistry
) => DifficultyEntry;
/**
 * The level `player` itself plays at: the game's for a person, and the same one always for a computer player, or for the barbarians. What the
 *  game's level gives the computer players comes on top, in its own row's `ai…` numbers.
 */
export declare const levelOf: (
  player: Player,
  gameDifficultyRegistry: GameDifficultyRegistry,
  clientRegistry: ClientRegistry
) => DifficultyEntry;
export default levelNumbers;
