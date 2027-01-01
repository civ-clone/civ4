import { RailroadTo, RoadTo } from '../Actions';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../../science/advanceTable';
import { routeOrders as routeOrderTable } from '@civ-clone/base-unit-action-build-route/lib/routeOrders';
import { routeTable } from '../../improvements/improvementTable';

const needs = (key: string) =>
    advanceOf(
      routeTable.find(({ entry }) => entry.key === key)!.build.prereqTech!
    ),
  ordersFor = routeOrderTable<typeof RoadTo | typeof RailroadTo>(
    [
      [RoadTo, needs('Road')],
      [RailroadTo, needs('Railroad')],
    ],
    Terraforms
  );

/** The roads `unit` may be told to build all the way to a tile. */
export const routeOrders = (
  unit: Unit,
  playerResearchRegistry: PlayerResearchRegistry
): (typeof RoadTo | typeof RailroadTo)[] =>
  ordersFor(unit, playerResearchRegistry);

export default routeOrders;
