import { CostContext } from '../../lib/cost';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/**
 * Barbarians research nothing, but pick up what others know, a little each turn, and sooner the more of them know it.
 */
export declare const getRules: (
  game: CostContext & Pick<Game, 'strategyNotes'>
) => TurnStart[];
export default getRules;
