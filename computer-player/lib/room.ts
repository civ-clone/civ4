import { Happiness, Unhappiness } from '../../happiness/Yields';
import { Health, Unhealthiness } from '../../health/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** How many more people there's room for in a city that makes `yields` before one of them would be angry: less than 0 with some who are already. */
export const roomFor = (yields: Yield[]): number =>
  reduceYield(yields, Happiness) - reduceYield(yields, Unhappiness);

/** How many more it has before they'd be ill. */
export const healthLeft = (yields: Yield[]): number =>
  reduceYield(yields, Health) - reduceYield(yields, Unhealthiness);
