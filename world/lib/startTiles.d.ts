import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** How good a place for a city `tile` is by what's around it, before anything's been done to the land: next to nothing for poor ground. */
export declare const siteWorth: (
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
) => number;
/** How far apart people should start, by how much land there is for each of `players` to have a world's share of cities on. */
export declare const startingRange: (world: World, players: number) => number;
/**
 * Where the next player starts: on the land with the most to go round for those already `used` on it and one more, the
 *  best place there by what's around it and how far it is from everybody else. `undefined` when there's nowhere.
 */
export declare const startTileFor: (
  world: World,
  used: Tile[],
  game: Pick<Game, 'goodyHuts' | 'players' | 'rules' | 'terrainFeatures'>
) => Tile | undefined;
export default startTileFor;
