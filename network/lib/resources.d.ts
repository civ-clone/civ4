import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** How many of a resource `city` has the use of, by its key: what it's brought, and what its corporations make. */
export declare const amountsIn: (
  city: City,
  game: Game
) => (key: string) => number;
/** Every resource `city` has the use of, by its key. */
export declare const resourcesOf: (city: City, game: Game) => Set<string>;
/** Whether `player` has `key` beside `tile`, or on it, to build a route there with. */
export declare const isInReach: (
  key: string,
  tile: Tile,
  player: Player,
  game: Game
) => boolean;
export default resourcesOf;
