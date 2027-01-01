import { DifficultyEntry } from '../tables/difficulties';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { eraIndex } from '../science/lib/era';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { levelNumbers } from './level';

/**
 * What something that costs `cost` costs `player`: the same for a person, and for the barbarians, but the percentage
 *  that the game's level gives for a computer player, and less with each era they reach at the harder ones. Never less than `least`.
 */
export const computersPay = (
  player: Player,
  cost: number,
  percentOf: (level: DifficultyEntry) => number,
  {
    clients,
    difficulty,
    playerResearch,
  }: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>,
  least: number = 1
): number => {
  if (isHuman(player, clients) || isBarbarian(player)) {
    return cost;
  }

  const level = levelNumbers(difficulty),
    perEra =
      (level.aiPerEraModifier ?? 0) *
      eraIndex(playerResearch.getByPlayer(player));

  return Math.max(
    least,
    Math.floor(
      (Math.floor((cost * percentOf(level)) / 100) *
        Math.max(0, 100 + perEra)) /
        100
    )
  );
};

export default computersPay;
