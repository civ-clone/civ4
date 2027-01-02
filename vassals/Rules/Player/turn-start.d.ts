import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** When computer players come to serve each other, and when they've had enough of it. Who comes to a person waits to be taken in (`approaches`). */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
