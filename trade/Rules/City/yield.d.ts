import CityYield from '@civ-clone/core-city/Rules/Yield';
import { Game } from '@civ-clone/core-game';
/** What a city's commerce from its trade with others is called among its yields. */
export declare const TRADE_ROUTE = 'trade-route';
export declare const getRules: (game: Game) => CityYield[];
export default getRules;
