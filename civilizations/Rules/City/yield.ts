import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Yield from '@civ-clone/core-yield/Yield';
import { Yield as CityYield } from '@civ-clone/core-city/Rules/Yield';
import { traitsOf } from '../../lib/traits';
import { yieldsOf } from '../../../city/lib/yieldTypes';

/** What each city of a leader's makes for nothing: a Creative one's has culture. */
export const getRules = (): CityYield[] => [
  new CityYield(
    'civ4-civilizations:city/yield/free',
    new Effect((city: City): Yield[] =>
      traitsOf(city.player()).flatMap(({ commerceChanges, key }) =>
        yieldsOf(commerceChanges, key)
      )
    )
  ),
];

export default getRules;
