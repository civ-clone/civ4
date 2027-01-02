import { Game } from '@civ-clone/core-game';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
/** What a tile makes of each, as the tables name them. */
export type Amounts = {
  food: number;
  production: number;
  commerce: number;
};
/**
 * What `tile` makes before anybody works on it: its ground, a hill's and a lake's changes, what grows there and the river
 *  by it, and the `resource` on it. Never less than nothing. Woods take the commerce of a river from the ground
 *  beneath them. Nobody works a Peak or a frozen sea, whatever is there.
 */
export declare const natureOf: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  resource?: Partial<Amounts>
) => Amounts;
export declare const getRules: (
  game: Pick<Game, 'extension' | 'playerResearch' | 'terrainFeatures'>
) => TileYield[];
export default getRules;
