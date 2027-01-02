import { Game } from '@civ-clone/core-game';
import Struck from '../../../nuclear/Rules/Struck';
/** A nuclear weapon tires everybody it's used on, and its player's own people four times as much, wherever it was. */
export declare const getRules: (game: Game) => Struck[];
export default getRules;
