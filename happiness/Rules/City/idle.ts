import { Happiness, Unhappiness } from '../../Yields';
import CitizensIdle from '@civ-clone/base-city-lifecycle/Rules/CitizensIdle';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { reduceYields } from '@civ-clone/core-yield/lib/reduceYields';

/** Nobody works who is angry: as many as the city is unhappier than it's happy. */
export const getRules = (): CitizensIdle[] => [
  new CitizensIdle(
    'civ4-happiness:city/citizens-idle/angry',
    new Effect((city: City): number => {
      const [happiness, unhappiness] = reduceYields(
        city.yields(),
        Happiness,
        Unhappiness
      );

      return unhappiness - happiness;
    })
  ),
];

export default getRules;
