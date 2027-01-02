import {
  BuildCost,
  buildCosts,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import { knownProject, partTable, projectTable } from '../../projectTable';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { computersPay } from '../../../difficulty/computersPay';

/** What each costs: as the table has it, and what the level gives a computer player off that. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): (BuildCost | BuildCostModifier)[] => [
  ...buildCosts(
    [...projectTable, ...partTable].map(
      ({ item, entry }): [typeof Buildable, number] => [
        item as unknown as typeof Buildable,
        entry.cost,
      ]
    ),
    'civ4-projects:city/build-cost'
  ),
  new BuildCostModifier(
    'civ4-projects:city/build-cost/computer-player',
    new Criterion(
      (buildItem: BuildItem, city: City | null): boolean =>
        city !== null && knownProject(buildItem.item() as never) !== null
    ),
    new Effect(
      (buildItem: BuildItem, city: City | null, cost: number): number =>
        computersPay(
          city!.player(),
          cost,
          ({ aiCreatePercent, aiWorldCreatePercent }) =>
            knownProject(buildItem.item() as never)!.entry
              .maxGlobalInstances !== undefined
              ? aiWorldCreatePercent
              : aiCreatePercent,
          game
        )
    )
  ),
];

export default getRules;
