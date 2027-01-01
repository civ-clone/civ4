import Action from '@civ-clone/core-player/Rules/Action';
import { Game } from '@civ-clone/core-game';
export declare const getRules: ({
  playerTradeRates,
}: Pick<Game, 'playerTradeRates'>) => Action[];
export default getRules;
