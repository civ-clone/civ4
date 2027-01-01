import TradeRate from '@civ-clone/core-trade-rate/TradeRate';
import Yield from '@civ-clone/core-yield/Yield';
export { Research } from '@civ-clone/base-trade-rate-research/Research';
export { Tax } from '@civ-clone/base-trade-rate-tax/Tax';
export declare class Culture extends TradeRate {
  static readonly type = 'CultureTradeRate';
  static tradeYield: typeof Yield;
}
export declare class Espionage extends TradeRate {
  static readonly type = 'EspionageTradeRate';
  static tradeYield: typeof Yield;
}
