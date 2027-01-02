import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A city that's gone has no branches. A corporation that was run from it goes on, run from nowhere. */
export declare const getRules: (game: Pick<Game, 'extension'>) => Destroyed[];
export default getRules;
