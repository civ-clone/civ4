import { Oasis } from '../TerrainFeatures';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { defines } from '../../tables/defines';
import { featureOn, isPeak, isRiverSide } from './onTile';

/** Whether `tile` is water in a body no larger than a lake's. Counted only as far as it takes to tell. */
export const isLake = (tile: Tile): boolean => {
  if (!tile.isWater()) {
    return false;
  }

  const body = new Set<Tile>([tile]);

  for (const water of body) {
    if (body.size > defines.LAKE_MAX_AREA_SIZE) {
      return false;
    }

    water
      .getNeighbours()
      .filter((beside) => beside.isWater())
      .forEach((beside) => body.add(beside));
  }

  return body.size <= defines.LAKE_MAX_AREA_SIZE;
};

/** Whether `tile` is land with fresh water: a river along it, or a lake or an oasis on it or beside it. */
export const hasFreshWater = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  tile.isLand() &&
  !isPeak(tile) &&
  (isRiverSide(tile, terrainFeatureRegistry) ||
    [tile, ...tile.getNeighbours()].some(
      (beside) =>
        isLake(beside) ||
        featureOn(beside, Oasis, terrainFeatureRegistry) !== null
    ));

export default hasFreshWater;
