import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/**
 * A city's commerce, shared out by its player's rates to a hundredth, the gold being what's left. A modifier, not a
 *  `Yield` rule, as what adds to the commerce itself comes before it.
 */
export declare const getRules: (
  game: Pick<Game, 'availableTradeRates' | 'playerTradeRates' | 'rules'>
) => YieldModifier[];
export default getRules;
