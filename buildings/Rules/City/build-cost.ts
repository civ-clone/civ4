import {
  BuildCost,
  buildCosts,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import { buildingTable, knownBuilding } from '../../buildingTable';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { computersPay } from '../../../difficulty/computersPay';

/** What each building costs: as the table has it, and what the level gives a computer player off that. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): (BuildCost | BuildCostModifier)[] => {
  const knownItem = (buildItem: BuildItem) =>
    knownBuilding(buildItem.item() as unknown as typeof CityImprovement);

  return [
    ...buildCosts(
      buildingTable
        .filter(({ entry }) => entry.cost > 0)
        .map(({ building, entry }): [typeof Buildable, number] => [
          building as unknown as typeof Buildable,
          entry.cost,
        ]),
      'civ4-buildings:city/build-cost'
    ),
    new BuildCostModifier(
      'civ4-buildings:city/build-cost/computer-player',
      new Criterion(
        (buildItem: BuildItem, city: City | null): boolean =>
          city !== null && knownItem(buildItem) !== null
      ),
      new Effect(
        (buildItem: BuildItem, city: City | null, cost: number): number =>
          computersPay(
            city!.player(),
            cost,
            ({ aiConstructPercent, aiWorldConstructPercent }) =>
              knownItem(buildItem)!.limit === 'world'
                ? aiWorldConstructPercent
                : aiConstructPercent,
            game
          )
      )
    ),
  ];
};

export default getRules;
