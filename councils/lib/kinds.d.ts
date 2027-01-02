import { Chamber } from './chamber';
import { Game } from '@civ-clone/core-game';
import Motion from '@civ-clone/base-council/Motion';
import Player from '@civ-clone/core-player/Player';
import { VoteEntry } from '../../tables/votes';
/** Not a motion, but whoever heads a council being asked for one. */
export declare const PROPOSE = 'Propose';
/** What chooses who heads `council`. */
export declare const electionOf: (council: string) => VoteEntry;
/** Whether `vote` is for somebody, rather than for or against something. */
export declare const isForSomebody: ({
  secretaryGeneral,
  victory,
}: VoteEntry) => boolean;
/** Whether everybody who'd have a vote on `motion` could do what it asks of them. */
export declare const canBeDone: (
  motion: Motion,
  { members, needed, votesOf }: Chamber,
  game: Game
) => boolean;
/** Whether `motion` may be put to the council that `chamber` is of. */
export declare const mayBePut: (
  motion: Motion,
  chamber: Chamber,
  game: Game
) => boolean;
/** Everything that whoever heads the council could put to it now. */
export declare const motionsFor: (chamber: Chamber, game: Game) => Motion[];
/** Whether `player` can have none of `motion` even if it's carried, which keeps it from being: it asks something of them. */
export declare const mayDefy: (
  player: Player,
  motion: Motion,
  { council, members }: Chamber,
  game: Game
) => boolean;
/** Does what `motion`, which has been carried, says. */
export declare const carryOut: (
  motion: Motion,
  { members }: Chamber,
  game: Game
) => void;
/** What `kind` of motion did no longer holds. */
export declare const repeal: (
  kind: string,
  game: Pick<Game, 'extension'>
) => void;
