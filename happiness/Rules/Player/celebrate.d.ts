import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** Once its turn is done, a large city that's happy and healthy may celebrate until the next, the likelier the larger it is. */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
