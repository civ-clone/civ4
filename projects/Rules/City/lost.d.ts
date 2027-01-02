import Created from '@civ-clone/core-city/Rules/Created';
import { Game } from '@civ-clone/core-game';
import Lost from '@civ-clone/core-city/Rules/Lost';
import ShipLost from '@civ-clone/core-spaceship/Rules/Lost';
/** A ship in flight is lost with its player's capital. One that hasn't left isn't, and another can be begun. */
export declare const getRules: (game: Game) => (Created | Lost | ShipLost)[];
export default getRules;
