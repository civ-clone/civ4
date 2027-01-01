import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** Every resource `city` has the use of, by its key. A National Park does without Coal. */
export declare const resourcesOf: (city: City, game: Game) => Set<string>;
/** Whether `player` has `key` beside `tile`, or on it, to build a route there with. */
export declare const isInReach: (
  key: string,
  tile: Tile,
  player: Player,
  game: Game
) => boolean;
export default resourcesOf;
