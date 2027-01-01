import { BuildEntry } from '../tables/builds';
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
/** Every job there is, in the order the game lists them. */
export declare const workerJobs: KnownJob[];
export default workerJobs;
