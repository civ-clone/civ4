import { Health, Unhealthiness } from '../../Yields';
import City from '@civ-clone/core-city/City';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import { Food } from '../../../city/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYields } from '@civ-clone/core-yield/lib/reduceYields';

/** Those who are ill eat as much food again. */
export const getRules = (): Cost[] => [
  new Cost(
    'civ4-health:city/cost/unhealthiness',
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const [health, unhealthiness] = reduceYields(
        yields,
        Health,
        Unhealthiness
      );

      return unhealthiness > health
        ? [new Food(health - unhealthiness, Unhealthiness.name)]
        : [];
    })
  ),
];

export default getRules;
