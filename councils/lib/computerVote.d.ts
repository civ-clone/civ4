import { Choice } from '@civ-clone/base-council/Ballot';
import { Chamber } from './chamber';
import { Game } from '@civ-clone/core-game';
import Motion from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
/** Whether `player`, who heads the council, would put `motion` to it. */
export declare const wouldPropose: (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
) => boolean;
/** How `player` votes on `motion`. */
export declare const computerVote: (
  player: Player,
  motion: Motion,
  chamber: Chamber,
  game: Game
) => Choice;
export default computerVote;
