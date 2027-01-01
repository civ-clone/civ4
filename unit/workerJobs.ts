import * as Actions from './Actions';
import * as Busies from './Busy';
import { BuildEntry, builds } from '../tables/builds';
import { improvementTable, routeTable } from '../improvements/improvementTable';
import BuildingMine from '@civ-clone/base-unit-action-build-mine/Rules/BuildingMine';
import BuildingRailroad from '@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad';
import BuildingRoad from '@civ-clone/base-unit-action-build-road/Rules/BuildingRoad';
import Busy from '@civ-clone/core-unit/Rules/Busy';
import DelayedAction from '@civ-clone/core-unit/DelayedAction';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';

/** Something a worker, or a boat, does to a tile: what it makes, or nothing for what it only clears. */
export interface KnownJob {
  job: typeof DelayedAction;
  busy: typeof Busy;
  build: BuildEntry;
  improvement: typeof TileImprovement | null;
}

const shared: { [job: string]: typeof Busy } = {
  BuildMine: BuildingMine,
  BuildRailroad: BuildingRailroad,
  BuildRoad: BuildingRoad,
};

/** Every job there is, in the order the game lists them. */
export const workerJobs: KnownJob[] = builds.map((build) => {
  const made = [...improvementTable, ...routeTable].find(
      (known) => known.build?.key === build.key
    ),
    name = made === undefined ? build.key : `Build${build.key}`;

  return {
    job: (Actions as unknown as { [name: string]: typeof DelayedAction })[name],
    busy:
      shared[name] ??
      (Busies as unknown as { [name: string]: typeof Busy })[
        made === undefined
          ? name.replace(/^Remove/, 'Removing').replace(/^Scrub/, 'Scrubbing')
          : name.replace(/^Build/, 'Building')
      ],
    build,
    improvement: made?.improvement ?? null,
  };
});

export default workerJobs;
