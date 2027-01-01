import { JobGame, leaveLostJobs } from '../../lib/jobs';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

export const getRules = (game: JobGame): TurnStart[] => [
  new TurnStart(
    'civ4-unit:player/turn-start/leave-jobs',
    // Before any of them is done.
    new High(),
    new Effect((player: Player): void =>
      leaveLostJobs(game.units.getByPlayer(player), game)
    )
  ),
];

export default getRules;
