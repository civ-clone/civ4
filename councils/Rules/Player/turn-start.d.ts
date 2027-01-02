import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** People are asked at the start of their turn for what a council wants of them. Nothing here waits for an answer. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
