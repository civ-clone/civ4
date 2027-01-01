import { Cause } from '../../city/lib/causes';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** What keeps `city`'s people well, or makes them ill where it's below nothing. */
export declare const healthOf: (city: City, game: Game) => Cause[];
export default healthOf;
