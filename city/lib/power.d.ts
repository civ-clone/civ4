import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** Whether `city` has electricity. */
export declare const hasPower: (city: City, game: Game) => boolean;
/** Whether any of it is clean, in which case none of it makes anybody ill. */
export declare const hasCleanPower: (city: City, game: Game) => boolean;
