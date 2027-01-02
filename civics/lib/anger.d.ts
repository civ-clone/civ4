import City from '@civ-clone/core-city/City';
import { Cause } from '../../city/lib/causes';
import { Game } from '@civ-clone/core-game';
/**
 * How many of `city`'s people are unhappy at how they're governed, in thousandths of them: at being hurried or drafted,
 *  and at not having what others have, and at their ruler having defied a council.
 */
export declare const civicAnger: (city: City, game: Game) => Cause[];
export default civicAnger;
