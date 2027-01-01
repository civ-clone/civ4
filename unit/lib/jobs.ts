import { KnownJob, workerJobs } from '../workerJobs';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import { Game } from '@civ-clone/core-game';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import Unit from '@civ-clone/core-unit/Unit';
import { canImprove } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import { countsWork } from '@civ-clone/core-unit/sharedWork';
import { mayClear, workRateOf } from './work';

export type JobGame = Pick<
  Game,
  | 'cities'
  | 'cityImprovements'
  | 'clients'
  | 'difficulty'
  | 'extension'
  | 'interactions'
  | 'pendingEffects'
  | 'playerResearch'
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

const workOf = (
  unit: Unit,
  { pendingEffects }: Pick<JobGame, 'pendingEffects'>
): PendingEffect | undefined =>
  pendingEffects.getByTarget(unit).filter(countsWork).pop();

// The turn it's done, if everybody at it carries on, which is for the player to be told.
const endsOn = (workers: [Unit, PendingEffect][], game: JobGame): number => {
  const data = workers.map(([, effect]) => effect.data()),
    cost = Math.max(...data.map((each) => Number(each.cost)));

  let turn = game.turn.value(),
    work = Math.max(...data.map((each) => Number(each.work)));

  while (work < cost) {
    turn++;

    const done = workers
      .filter((_, index) => Number(data[index].worked) < turn)
      .reduce((total, [unit]) => total + workRateOf(unit, game), 0);

    if (done === 0 && data.every((each) => Number(each.worked) < turn)) {
      break;
    }

    work += done;
  }

  return turn;
};

/**
 * A turn's work is done as it's ordered, and after that as each turn ends. The engine does it as the next begins, which
 *  is the same but for the first, as that turn's has been done: `unit`, just given a job, next works a turn later.
 */
export const workFromNextTurn = (unit: Unit, game: JobGame): void => {
  const job = jobOf(unit),
    own = workOf(unit, game);

  if (own === undefined) {
    return;
  }

  own.setData({ ...own.data(), worked: String(game.turn.value() + 1) });

  const workers = game.units
      .getByTile(unit.tile())
      .filter(
        (other) => other.player() === unit.player() && jobOf(other) === job
      )
      .map((other) => [other, workOf(other, game)])
      .filter((each): each is [Unit, PendingEffect] => each[1] !== undefined),
    endTurn = String(endsOn(workers, game));

  workers.forEach(([, effect]) =>
    effect.setData({ ...effect.data(), endTurn })
  );
};

/**
 * `unit` is called from its job: if it's given it again this turn it has this turn's work to do, unless that's when it
 *  was first given it.
 */
export const workAgain = (
  unit: Unit,
  game: Pick<JobGame, 'pendingEffects'>
): void => {
  const own = workOf(unit, game);

  own?.setData({
    ...own.data(),
    worked: String(Number(own.data().worked) - 1),
  });
};
