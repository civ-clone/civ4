import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import { Game } from '@civ-clone/core-game';
/** Counts a player's wins over barbarians, the first few of which are made easy. */
export declare const getRules: (
  game: Pick<Game, 'strategyNotes'>
) => BattleFought[];
export default getRules;
