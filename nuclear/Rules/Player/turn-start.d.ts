import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** A Nuclear Plant may blow up, if hardly ever. The city loses it, and all else that it might to a nuclear weapon. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
