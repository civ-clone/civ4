import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/**
 * Works out everybody's borders again, and has the people of any city that gains land, and has somebody idle, find work
 *  on it: whoever lost theirs to somebody else's culture is idle until then. `founded` is a city that nobody works for yet.
 */
export declare const redraw: (game: Game, founded?: City) => void;
export default redraw;
