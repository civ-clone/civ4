import { DifficultyEntry, difficulties } from '../tables/difficulties';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { Noble } from './Difficulties';
import Player from '@civ-clone/core-player/Player';
import { defines } from '../tables/defines';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';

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

const computers = difficulties.find(({ key }) => key === defines.AI_HANDICAP)!;

/**
 * The level `player` itself plays at: the game's for a person, and the same one always for a computer player. What the
 *  game's level gives the computer players comes on top, in its own row's `ai…` numbers.
 */
export const levelOf = (
  player: Player,
  gameDifficultyRegistry: GameDifficultyRegistry,
  clientRegistry: ClientRegistry
): DifficultyEntry =>
  isHuman(player, clientRegistry)
    ? levelNumbers(gameDifficultyRegistry)
    : computers;

export default levelNumbers;
