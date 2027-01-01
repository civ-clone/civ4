import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How strongly `city`'s people would go over to `player`. */
export declare const pullOf: (city: City, player: Player, game: Game) => number;
/** And how firmly whoever is in it holds them, twice as much at war. */
export declare const holdOn: (city: City, player: Player, game: Game) => number;
/**
 * A city whose people feel more of somebody else's culture than their own may rise, unless it's well held. The first time
 *  is a warning, and it's in unrest for a while. The next, it goes over, but never to whoever has held it before. Nobody
 *  has to be warned who's with the barbarians.
 */
export declare const mayRevolt: (city: City, game: Game) => void;
export default mayRevolt;
