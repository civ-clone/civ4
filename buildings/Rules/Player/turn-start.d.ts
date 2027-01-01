import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** The United Nations want only that there have been enough civilizations. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
