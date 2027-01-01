import { Production } from '../../../city/Yields';
import { percentOf, productionModifiers } from '../../../city/lib/modifiers';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Priority from '@civ-clone/core-rule/Priority';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { cityWorks } from '../../../city/CityWorks';
import { knownProcess } from '../../processTable';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { yieldTypes } from '../../../city/lib/yieldTypes';

/**
 * What a city makes of its production instead of building, once what adds to its commerce has been counted: nothing adds
 *  to this. What it had over from before stays over.
 */
export const getRules = (game: Game): YieldModifier[] => [
  new YieldModifier(
    'civ4-processes:city/yield-modifier',
    new Priority(4000),
    new Effect((city: City, yields: Yield[], base: Yield[]): Yield[] => {
      const known = knownProcess(
        game.cityBuilds.getByCity(city)?.building()?.item()
      );

      if (known === null) {
        return [];
      }

      const made = Math.floor(
        ((reduceYield(base, Production) -
          (game.extension(cityWorks).getByCity(city)?.spare() ?? 0)) *
          percentOf(productionModifiers(city, null, game))) /
          100
      );

      return Object.entries(known.entry.productionToCommerceModifiers)
        .map(
          ([kind, percent]) =>
            new yieldTypes[kind as 'culture' | 'gold' | 'research'](
              (made * percent) / 100,
              known.process.name
            )
        )
        .filter((each) => each.value() > 0);
    })
  ),
];

export default getRules;
