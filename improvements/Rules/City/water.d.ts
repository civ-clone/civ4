import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A city carries water to the farms about it, so they're worked out again when one is founded or is no more. */
export declare const getRules: (game: Game) => (Created | Destroyed)[];
export default getRules;
