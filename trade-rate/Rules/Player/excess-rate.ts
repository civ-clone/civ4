import Effect from '@civ-clone/core-rule/Effect';
import ExcessRate from '@civ-clone/core-trade-rate/Rules/ExcessRate';
import { Tax } from '../../TradeRates';
import TradeRate from '@civ-clone/core-trade-rate/TradeRate';

/** What a rate may no longer have goes to gold. */
export const getRules = (): ExcessRate[] => [
  new ExcessRate(
    'civ4-trade-rate:player/excess-rate',
    new Effect((): (typeof TradeRate)[] => [Tax])
  ),
];

export default getRules;
