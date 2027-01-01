import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import FreeSpecialists from '@civ-clone/base-city-lifecycle/Rules/FreeSpecialists';
import { Game } from '@civ-clone/core-game';
import { freeSpecialistsOf } from '../../lib/specialists';

/** Those a city has besides its own people. */
export const getRules = (game: Game): FreeSpecialists[] => [
  new FreeSpecialists(
    'civ4-city:city/free-specialists',
    new Effect((city: City): number => freeSpecialistsOf(city, game))
  ),
];

export default getRules;
