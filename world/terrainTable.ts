import byClass from '../lib/byClass';
import * as features from './TerrainFeatures';
import * as terrainClasses from './Terrains';
import { FeatureEntry, features as featureEntries } from '../tables/features';
import { TerrainEntry, terrains } from '../tables/terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';

/** What the tables call each of these otherwise. Hill isn't among the terrains here, but lies over one. */
const named: { [key: string]: string } = { Peak: 'Mountains' };

/** Every terrain with what the table says of it, in the order the game lists them. */
export const terrainTable: {
  terrain: typeof Terrain;
  entry: TerrainEntry;
}[] = terrains
  .filter(({ key }) => key !== 'Hill')
  .map((entry) => ({
    terrain: (terrainClasses as { [name: string]: typeof Terrain })[
      named[entry.key] ?? entry.key
    ],
    entry,
  }));

/** The same of what grows or lies on the ground. */
export const featureTable: {
  feature: typeof TerrainFeature;
  entry: FeatureEntry;
}[] = featureEntries.map((entry) => ({
  feature: (features as unknown as { [name: string]: typeof TerrainFeature })[
    entry.key === 'Ice' ? 'SeaIce' : entry.key
  ],
  entry,
}));

const ofTerrain = byClass(terrainTable, ({ terrain }) => terrain),
  ofFeature = byClass(featureTable, ({ feature }) => feature);

/** What the table says of `terrain`, or nothing of one an add-on brings. */
export const terrainEntry = (terrain: Terrain): TerrainEntry | null =>
  ofTerrain(terrain)?.entry ?? null;

/** And of `feature`: nothing of a Hill, a river or a resource, which aren't the table's. */
export const featureEntry = (feature: TerrainFeature): FeatureEntry | null =>
  ofFeature(feature)?.entry ?? null;

/** Whether the table lets `FeatureType` be on `terrain`. */
export const suits = (
  FeatureType: typeof TerrainFeature,
  terrain: Terrain
): boolean => {
  const key = terrainEntry(terrain)?.key;

  return (
    key !== undefined &&
    featureTable.find(({ feature }) => feature === FeatureType)?.entry
      .terrainBooleans?.[key] === 1
  );
};
