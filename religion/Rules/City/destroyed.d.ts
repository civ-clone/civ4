import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A city that's gone has no religion. One that was holy to somebody is holy no more, and nowhere else is instead. */
export declare const getRules: (game: Pick<Game, 'extension'>) => Destroyed[];
export default getRules;
