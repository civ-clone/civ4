import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
/** The councils sit between turns, before anybody's found to have won by what they decide. */
export declare const getRules: (game: Game) => End[];
export default getRules;
