import { Hill, River } from '../TerrainFeatures';
import { Mountains } from '../Terrains';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';

/** The `FeatureType` on `tile`, or nothing. */
export const featureOn = <Feature extends TerrainFeature>(
  tile: Tile,
  FeatureType: new (...args: any[]) => Feature,
  terrainFeatureRegistry: TerrainFeatureRegistry
): Feature | null =>
  (terrainFeatureRegistry
    .getByTerrain(tile.terrain())
    .find((feature) => feature instanceof FeatureType) as
    | Feature
    | undefined) ?? null;

export const isHill = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean => featureOn(tile, Hill, terrainFeatureRegistry) !== null;

export const isPeak = (tile: Tile): boolean =>
  tile.terrain() instanceof Mountains;

/** Whether a river runs along any of `tile`'s edges. */
export const isRiverSide = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean => featureOn(tile, River, terrainFeatureRegistry) !== null;

/** Whether a river runs between `from` and `to`, two tiles beside each other: one that's crossed to go from one to the other. */
export const riverBetween = (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  (featureOn(from, River, terrainFeatureRegistry)?.edges() ?? []).some(
    (edge) => from.neighbour(edge as Parameters<Tile['neighbour']>[0]) === to
  );
