import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** The world warms as a turn ends, by what its cities and its wars have done to it. */
export declare const getRules: (game: Game) => End[];
export default getRules;
