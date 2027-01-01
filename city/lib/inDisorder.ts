import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';

/** Whether `city` does nothing at all for now, as one just taken, or anywhere under Anarchy. `yields` is what it has come to so far. */
export const inDisorder = (
  city: City,
  yields: Yield[],
  { rules }: Pick<Game, 'rules'>
): boolean =>
  rules
    .process(CivilDisorder, city, yields)
    .some((result: boolean): boolean => result);

export default inDisorder;
