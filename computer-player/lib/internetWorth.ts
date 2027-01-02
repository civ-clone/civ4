import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { wouldLearn } from '../../projects/lib/shareAdvances';

/** What each advance the Internet would bring at once is worth, and being told of all those to come. */
const AN_ADVANCE = 1.5,
  THOSE_TO_COME = 2;

/** How much good the Internet would do `player`: more, the more others know that they don't. Ours. */
export const internetScore = (player: Player, game: Game): number =>
  THOSE_TO_COME + AN_ADVANCE * wouldLearn(player, game).length;

export default internetScore;
