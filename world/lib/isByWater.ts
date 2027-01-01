import Tile from '@civ-clone/core-world/Tile';
import { defines } from '../../tables/defines';
import waterBodyHasAtLeast from '@civ-clone/base-barbarians/lib/waterBody';

/** Whether `tile` is by a stretch of water of at least `size` tiles: a sea's, unless it's said. */
export const isByWater = (
  tile: Tile,
  size: number = defines.MIN_WATER_SIZE_FOR_OCEAN
): boolean =>
  tile
    .getNeighbours()
    .some((beside) => beside.isWater() && waterBodyHasAtLeast(beside, size));

export default isByWater;
