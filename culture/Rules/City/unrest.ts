import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { unrestIn } from '../../lib/cityCulture';

/** A city that won't do as it's told makes nothing. */
export const getRules = (game: Pick<Game, 'extension'>): CivilDisorder[] => [
  new CivilDisorder(
    'civ4-culture:city/civil-disorder/unrest',
    new Criterion((city: City): boolean => unrestIn(city, game) > 0),
    new Effect((): boolean => true)
  ),
];

export default getRules;
