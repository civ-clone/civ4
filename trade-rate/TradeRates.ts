import {
  Culture as CultureYield,
  Espionage as EspionageYield,
} from '../city/Yields';
import TradeRate from '@civ-clone/core-trade-rate/TradeRate';
import Yield from '@civ-clone/core-yield/Yield';

export { Research } from '@civ-clone/base-trade-rate-research/Research';
export { Tax } from '@civ-clone/base-trade-rate-tax/Tax';

// A save names each of these by its `type`, as its yield has the name already.
export class Culture extends TradeRate {
  static readonly type = 'CultureTradeRate';

  static tradeYield: typeof Yield = CultureYield;
}

export class Espionage extends TradeRate {
  static readonly type = 'EspionageTradeRate';

  static tradeYield: typeof Yield = EspionageYield;
}
