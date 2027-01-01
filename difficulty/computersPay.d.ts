import { DifficultyEntry } from '../tables/difficulties';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * What something that costs `cost` costs `player`: the same for a person, and for the barbarians, but the percentage
 *  that the game's level gives for a computer player, and less with each era they reach at the harder ones. Never less than `least`.
 */
export declare const computersPay: (
  player: Player,
  cost: number,
  percentOf: (level: DifficultyEntry) => number,
  {
    clients,
    difficulty,
    playerResearch,
  }: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>,
  least?: number
) => number;
export default computersPay;
