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

type Direction = Parameters<Tile['neighbour']>[0];

const corners: [Direction, Direction, Direction][] = [
  ['nw', 'n', 'w'],
  ['ne', 'n', 'e'],
  ['se', 's', 'e'],
  ['sw', 's', 'w'],
];

// Whether a river runs along the edge between two tiles side by side.
const edgeBetween = (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  (featureOn(from, River, terrainFeatureRegistry)?.edges() ?? []).some(
    (edge) => from.neighbour(edge as Direction) === to
  );

/**
 * Whether a river is crossed to go from `from` to `to`, a tile beside it or at its corner. Across a corner, it's crossed
 *  if there's no way round by either of the tiles between without crossing it, or the water it comes to.
 */
export const riverBetween = (
  from: Tile,
  to: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean => {
  if (from.isWater() || to.isWater()) {
    return false;
  }

  if (edgeBetween(from, to, terrainFeatureRegistry)) {
    return true;
  }

  const corner = corners.find(
    ([direction]) => from.neighbour(direction) === to
  );

  if (corner === undefined) {
    return false;
  }

  const ways = corner.slice(1).map((direction) => from.neighbour(direction)),
    crosses = (way: Tile | null): boolean =>
      way !== null &&
      (edgeBetween(from, way, terrainFeatureRegistry) ||
        edgeBetween(way, to, terrainFeatureRegistry));

  return (
    ways.some(crosses) &&
    ways.every((way) => way === null || way.isWater() || crosses(way))
  );
};

/** Whether `tile` is on a river: it runs along one of its edges, or turns at one of its corners, so that it's crossed to go on from there. */
export const isOnRiver = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  isRiverSide(tile, terrainFeatureRegistry) ||
  corners.some(([direction]) => {
    const across = tile.neighbour(direction);

    return (
      across !== null && riverBetween(tile, across, terrainFeatureRegistry)
    );
  });
