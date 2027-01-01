import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether a river leads from one tile to one beside it or at its corner: it runs along an edge of either that comes to
 *  the corner, or to either end of the edge, that they share.
 */
export declare const riverJoins: (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
export default riverJoins;
