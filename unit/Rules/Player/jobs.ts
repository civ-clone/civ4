import { KnownJob, workerJobs } from '../../workerJobs';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { canImprove } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import { mayClear } from '../../lib/work';

type JobGame = Pick<
  Game,
  'interactions' | 'pendingEffects' | 'rules' | 'terrainFeatures' | 'units'
>;

const stillWanted = (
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

/** A job is left as soon as it couldn't be begun: what it needed has gone, somebody has done better, or peace was made. */
export const getRules = (game: JobGame): TurnStart[] => [
  new TurnStart(
    'civ4-unit:player/turn-start/leave-jobs',
    // Before any of them is done.
    new High(),
    new Effect((player: Player): void =>
      game.units.getByPlayer(player).forEach((unit): void => {
        const busy = unit.busy(),
          job =
            busy === null
              ? undefined
              : workerJobs.find((known) => busy instanceof known.busy);

        if (job === undefined || stillWanted(unit, job, game)) {
          return;
        }

        unit.setBusy();
        unit.setActive();
        game.pendingEffects.unregister(
          ...game.pendingEffects.getByTarget(unit)
        );
      })
    )
  ),
];

export default getRules;
