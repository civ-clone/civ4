import { KnownJob, workerJobs } from '../workerJobs';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import { Game } from '@civ-clone/core-game';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import Unit from '@civ-clone/core-unit/Unit';
import { canImprove } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import { countsWork } from '@civ-clone/core-unit/sharedWork';
import { mayClear } from './work';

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
export const jobOf = (unit: Unit): KnownJob | undefined => {
  const busy = unit.busy();

  return busy === null
    ? undefined
    : workerJobs.find((known) => busy instanceof known.busy);
};

const mayStillBeDone = (
  unit: Unit,
  { build, improvement }: KnownJob,
  game: JobGame
): boolean =>
  improvement === null
    ? mayClear(unit, unit.tile(), build.featureStructs![0].featureType, game)
    : game.rules
        .get(Available)
        .some((rule) =>
          rule.validate(unit.tile(), improvement, unit.player())
        ) && canImprove(unit.tile(), improvement, unit.player(), game.rules);

/**
 * Has each of `units` leave its job if it couldn't be begun now: what it needed has gone, somebody has done better, or
 *  peace was made.
 */
export const leaveLostJobs = (units: Unit[], game: JobGame): void =>
  units.forEach((unit): void => {
    const job = jobOf(unit);

    if (job === undefined || mayStillBeDone(unit, job, game)) {
      return;
    }

    unit.setBusy();
    unit.setActive();
    game.pendingEffects.unregister(...game.pendingEffects.getByTarget(unit));
  });

/**
 * A turn's work is done as it's ordered, and after that as each turn ends. The engine does it as the next begins, which
 *  is the same but for the first, as that turn's has been done: `unit`, just given a job, next works a turn later.
 */
export const workFromNextTurn = (
  unit: Unit,
  { pendingEffects, turn }: Pick<JobGame, 'pendingEffects' | 'turn'>
): void =>
  pendingEffects
    .getByTarget(unit)
    .filter(countsWork)
    .forEach((effect: PendingEffect): void => {
      const data = effect.data();

      effect.setData({
        ...data,
        endTurn: String(Number(data.endTurn) + 1),
        worked: String(turn.value() + 1),
      });
    });
