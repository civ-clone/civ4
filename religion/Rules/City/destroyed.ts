import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';

/** A city that's gone has no religion. One that was holy to somebody is holy no more, and nowhere else is instead. */
export const getRules = (game: Pick<Game, 'extension'>): Destroyed[] => [
  new Destroyed(
    'civ4-religion:city/destroyed/religions',
    new Effect((city: City): void => game.extension(cityPressures).forget(city))
  ),
];

export default getRules;
