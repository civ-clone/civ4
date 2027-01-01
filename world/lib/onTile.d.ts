import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
/** The `FeatureType` on `tile`, or nothing. */
export declare const featureOn: <Feature extends TerrainFeature>(
  tile: Tile,
  FeatureType: new (...args: any[]) => Feature,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => Feature | null;
export declare const isHill: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
export declare const isPeak: (tile: Tile) => boolean;
/** Whether a river runs along any of `tile`'s edges. */
export declare const isRiverSide: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
/**
 * Whether a river is crossed to go from `from` to `to`, a tile beside it or at its corner. Across a corner, it's crossed
 *  if there's no way round by either of the tiles between without crossing it, or the water it comes to.
 */
export declare const riverBetween: (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
/** Whether `tile` is on a river: it runs along one of its edges, or turns at one of its corners, so that it's crossed to go on from there. */
export declare const isOnRiver: (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
