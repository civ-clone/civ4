import { Food, PopulationSupportFood, Production } from '../../Yields';
import City from '@civ-clone/core-city/City';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { defines } from '../../../tables/defines';
import { inDisorder } from '../../lib/inDisorder';
import Priority from '@civ-clone/core-rule/Priority';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { unitEntry } from '../../../unit/unitTable';

export const getRules = ({
  cityBuilds,
  cityGrowth,
  rules,
}: Pick<Game, 'cityBuilds' | 'cityGrowth' | 'rules'>): Cost[] => [
  new Cost(
    'civ4-city:city/cost/population-support-food',
    new Effect(
      (city: City): Yield =>
        new PopulationSupportFood(
          cityGrowth.getByCity(city).size() *
            defines.FOOD_CONSUMPTION_PER_POPULATION
        )
    )
  ),

  // Nobody in a city that does nothing starves, and nor does it grow: as food comes, it goes.
  new Cost(
    'civ4-city:city/cost/disorder',
    new Priority(2500),
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const left = reduceYield(yields, Food);

      return left !== 0 && inDisorder(city, yields, { rules })
        ? [new Food(-left, 'disorder')]
        : [];
    })
  ),

  // Settlers and Workers are fed while they're got ready: what food is left over goes into them, and the city doesn't grow.
  new Cost(
    'civ4-city:city/cost/food-to-production',
    new Low(),
    new Effect((city: City, yields: Yield[]): Yield[] => {
      const item = cityBuilds.getByCity(city)?.building()?.item() as unknown as
          | typeof Unit
          | undefined,
        left = reduceYield(yields, Food);

      return item === undefined || !unitEntry(item)?.food || left <= 0
        ? []
        : [new Food(-left, item.name), new Production(left, Food.name)];
    })
  ),
];

export default getRules;
