import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Before a player's cities make anything, whoever has become angry since the last turn stops, and whoever no longer is begins. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
