import Added from '@civ-clone/core-player/Rules/Added';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  availableTradeRates,
  playerTradeRates,
  rules,
}: Pick<Game, 'availableTradeRates' | 'playerTradeRates' | 'rules'>) => Added[];
export default getRules;
