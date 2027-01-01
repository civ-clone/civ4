import { RailroadTo, RoadTo } from '../Actions';
import PlayerResearchRegistry from '@civ-clone/core-science/PlayerResearchRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** The roads `unit` may be told to build all the way to a tile. */
export declare const routeOrders: (
  unit: Unit,
  playerResearchRegistry: PlayerResearchRegistry
) => (typeof RoadTo | typeof RailroadTo)[];
export default routeOrders;
