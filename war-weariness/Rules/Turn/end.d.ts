import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** It wears off a little each turn, and a little faster in peace. */
export declare const getRules: (game: Game) => End[];
export default getRules;
