import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Nothing more goes on what nobody may spend on now, as on spies once there's nobody left to spy on. */
export declare const getRules: ({
  playerTradeRates,
}: Pick<Game, 'playerTradeRates'>) => TurnStart[];
export default getRules;
