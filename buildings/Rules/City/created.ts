import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../Buildings';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** A civilization's first city has its Palace, and so has the first it founds after losing every other. */
export const getRules = ({
  cityImprovements,
  rules,
}: Pick<Game, 'cityImprovements' | 'rules'>): Created[] => [
  new Created(
    'civ4-buildings:city/created/palace',
    new Criterion((city: City): boolean => !isBarbarian(city.player())),
    new Criterion(
      (city: City): boolean =>
        capitalOf(city.player(), Palace, cityImprovements) === null
    ),
    new Effect((city: City): void => {
      new Palace(city, rules);
    })
  ),
];

export default getRules;
