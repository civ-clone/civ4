import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** A city that another trades with, and the commerce that brings a turn. */
export type TradeLink = {
  city: City;
  commerce: number;
};
/** How many cities `city` can trade with at a time. */
export declare const routesIn: (city: City, game: Game) => number;
/** What a turn's trade with `other` would bring `city`, whether or not it has any. */
export declare const tradeProfit: (
  city: City,
  other: City,
  game: Game
) => number;
/** Who `city` trades with, the best first. Nobody chooses it: each city has the best it can get. */
export declare const routesOf: (city: City, game: Game) => TradeLink[];
export default routesOf;
