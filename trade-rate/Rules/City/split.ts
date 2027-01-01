import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Trade } from '../../../city/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { inDisorder } from '../../../city/lib/inDisorder';
import { splitTrade } from '@civ-clone/base-trade-rate/lib/splitTrade';

/**
 * A city's commerce, shared out by its player's rates to a hundredth, the gold being what's left. A modifier, not a
 *  `Yield` rule, as what adds to the commerce itself comes before it.
 */
export const getRules = (
  game: Pick<Game, 'availableTradeRates' | 'playerTradeRates' | 'rules'>
): YieldModifier[] => {
  const split = splitTrade(
    Trade,
    Math.floor,
    game.availableTradeRates,
    game.playerTradeRates,
    {
      share: (total, percent) => Math.floor(total * percent) / 100,
      lastTakesRemainder: true,
    }
  );

  return [
    new YieldModifier(
      'civ4-trade-rate:city/yield-modifier/split',
      new Effect((city: City, yields: Yield[]): Yield[] => {
        if (inDisorder(city, yields, game)) {
          return [];
        }

        const shares = split(city, yields);

        // What the subtraction left isn't quite a hundredth.
        shares.forEach((share) =>
          share.set(Math.round(share.value() * 100) / 100, share.values()[0][1])
        );

        return shares;
      })
    ),
  ];
};

export default getRules;
