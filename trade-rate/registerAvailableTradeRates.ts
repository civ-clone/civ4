import { Culture, Espionage, Research, Tax } from './TradeRates';
import AvailableTradeRateRegistry from '@civ-clone/core-trade-rate/AvailableTradeRateRegistry';

/** What commerce can go to. The last of them takes what's left of it. */
const rates = [Research, Culture, Espionage, Tax];

export const registerAvailableTradeRates = (
  availableTradeRateRegistry: AvailableTradeRateRegistry
): void =>
  availableTradeRateRegistry.register(
    ...rates.filter((rate) => !availableTradeRateRegistry.includes(rate))
  );

export default registerAvailableTradeRates;
