import { Aggressive } from '@civ-clone/library-civilization/Traits';
import { KnownLeader } from '../civilizations/leaderTable';
import { Game } from '@civ-clone/core-game';
type LeaderTrait = typeof Aggressive;
/** The side a leader takes on each of the three scales the shared computer players go by. */
export declare const leaderTraits: ({
  entry,
  traits,
}: KnownLeader) => LeaderTrait[];
/** Has the computer players know each of `leaders` by them. */
export declare const registerTraits: (
  game: Game,
  leaders: KnownLeader[]
) => void;
export declare const register: (game: Game) => void;
export default register;
