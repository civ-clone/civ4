import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Cause } from '../../city/lib/causes';
/** What makes `city`'s people unhappy in proportion to how many they are: in thousandths of them. */
export declare const angerOf: (city: City, game: Game) => Cause[];
/**
 * What makes `city` happy, or unhappy where it's below nothing. What its people are unhappy about by how many they are
 *  comes to a whole number once it's all added up.
 */
export declare const moodOf: (city: City, game: Game) => Cause[];
export default moodOf;
