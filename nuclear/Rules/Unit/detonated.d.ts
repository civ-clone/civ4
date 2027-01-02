import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import { Game } from '@civ-clone/core-game';
/** What comes of a nuclear weapon sent at `tile`: nothing, if one of those it was sent at stops it. */
export declare const getRules: (game: Game) => Detonated[];
export default getRules;
