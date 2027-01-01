import { KnownJob } from '../workerJobs';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
export type JobGame = Pick<
  Game,
  | 'interactions'
  | 'pendingEffects'
  | 'rules'
  | 'terrainFeatures'
  | 'turn'
  | 'units'
>;
/** The job `unit` is at, if it's at one. */
export declare const jobOf: (unit: Unit) => KnownJob | undefined;
/**
 * Has each of `units` leave its job if it couldn't be begun now: what it needed has gone, somebody has done better, or
 *  peace was made.
 */
export declare const leaveLostJobs: (units: Unit[], game: JobGame) => void;
/**
 * A turn's work is done as it's ordered, and after that as each turn ends. The engine does it as the next begins, which
 *  is the same but for the first, as that turn's has been done: `unit`, just given a job, next works a turn later.
 */
export declare const workFromNextTurn: (
  unit: Unit,
  { pendingEffects, turn }: Pick<JobGame, 'pendingEffects' | 'turn'>
) => void;
