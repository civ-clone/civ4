import { Oasis } from '../TerrainFeatures';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { defines } from '../../tables/defines';
import { waterBodyOf } from './waterBody';
import { featureOn, isPeak, isOnRiver } from './onTile';

/** Whether `tile` is water in a body no larger than a lake's. */
export const isLake = (tile: Tile): boolean =>
  tile.isWater() && waterBodyOf(tile).size <= defines.LAKE_MAX_AREA_SIZE;

/** Whether `tile` is land with fresh water: a river by it, or a lake or an oasis on it or beside it. */
export const hasFreshWater = (
  tile: Tile,
  terrainFeatureRegistry: TerrainFeatureRegistry
): boolean =>
  tile.isLand() &&
  !isPeak(tile) &&
  (isOnRiver(tile, terrainFeatureRegistry) ||
    [tile, ...tile.getNeighbours()].some(
      (beside) =>
        isLake(beside) ||
        featureOn(beside, Oasis, terrainFeatureRegistry) !== null
    ));

export default hasFreshWater;
