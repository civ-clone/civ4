import { FeatureEntry } from '../tables/features';
import { TerrainEntry } from '../tables/terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
/** Every terrain with what the table says of it, in the order the game lists them. */
export declare const terrainTable: {
  terrain: typeof Terrain;
  entry: TerrainEntry;
}[];
/** The same of what grows or lies on the ground. */
export declare const featureTable: {
  feature: typeof TerrainFeature;
  entry: FeatureEntry;
}[];
/** What the table says of `terrain`, or nothing of one an add-on brings. */
export declare const terrainEntry: (terrain: Terrain) => TerrainEntry | null;
/** And of `feature`: nothing of a Hill, a river or a resource, which aren't the table's. */
export declare const featureEntry: (
  feature: TerrainFeature
) => FeatureEntry | null;
/** Whether the table lets `FeatureType` be on `terrain`. */
export declare const suits: (
  FeatureType: typeof TerrainFeature,
  terrain: Terrain
) => boolean;
