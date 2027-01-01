import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Cost from '@civ-clone/core-city-growth/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { computersPay } from '../../../difficulty/computersPay';
import { defines } from '../../../tables/defines';

/** The food a city of `size` stores before it grows. */
export const foodToGrow = (size: number): number =>
  defines.BASE_CITY_GROWTH_THRESHOLD + defines.CITY_GROWTH_MULTIPLIER * size;

export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): Cost[] => [
  new Cost(
    'civ4-city:city/growth-cost',
    new Effect((cityGrowth: CityGrowth): number =>
      computersPay(
        cityGrowth.city().player(),
        foodToGrow(cityGrowth.size()),
        ({ aiGrowthPercent }) => aiGrowthPercent,
        game
      )
    )
  ),
];

export default getRules;
