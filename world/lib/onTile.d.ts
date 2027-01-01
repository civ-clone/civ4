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
/** Whether a river runs between `from` and `to`, two tiles beside each other: one that's crossed to go from one to the other. */
export declare const riverBetween: (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
) => boolean;
