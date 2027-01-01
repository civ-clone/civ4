import {
  BuildCost,
  buildCosts,
} from '@civ-clone/core-city-build/Rules/BuildCost';
import { isTrained, trainingCost } from '../../lib/training';
import { knownUnit, unitTable } from '../../unitTable';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Buildable from '@civ-clone/core-city-build/Buildable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';

/** What each unit costs: as the table has it, and what the level gives a computer player off that. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
): (BuildCost | BuildCostModifier)[] => {
  const knownItem = (buildItem: BuildItem) =>
    knownUnit(buildItem.item() as unknown as typeof Unit);

  return [
    ...buildCosts(
      unitTable
        .filter(isTrained)
        .map((known): [typeof Buildable, number] => [
          known.unit as unknown as typeof Buildable,
          trainingCost(known, null, game),
        ]),
      'civ4-unit:city/build-cost'
    ),
    new BuildCostModifier(
      'civ4-unit:city/build-cost/computer-player',
      new Criterion(
        (buildItem: BuildItem, city: City | null): boolean =>
          city !== null && knownItem(buildItem) !== null
      ),
      new Effect((buildItem: BuildItem, city: City | null): number =>
        trainingCost(knownItem(buildItem)!, city!.player(), game)
      )
    ),
  ];
};

export default getRules;
