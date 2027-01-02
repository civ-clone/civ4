import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is there to wear down all who hold a city, whatever becomes of it. */
export declare const isSiegeEngine: (unit: Unit) => boolean;
/** In the order they go: those who wear down everybody there, and then whoever is likeliest to win. */
export declare const inOrder: (
  soldiers: Unit[],
  others: Unit[],
  game: Game
) => {
  chance: number;
  isFirst: boolean;
  unit: Unit;
}[];
/**
 * How likely `soldiers`, one after another, are to be rid of all `others` who hold `city`, with somebody left to take it.
 *  `worn` is what part of the city's own defences will have been brought down by then.
 */
export declare const assaultOdds: (
  soldiers: Unit[],
  others: Unit[],
  city: City,
  worn: number,
  game: Game
) => number;
