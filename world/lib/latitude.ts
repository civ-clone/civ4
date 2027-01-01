import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';

/** How far `tile` is from the equator, of 90. */
export const latitudeOf = (tile: Tile, world: World): number => {
  const middle = (world.height() - 1) / 2;

  return middle === 0 ? 0 : (Math.abs(tile.y() - middle) / middle) * 90;
};

export default latitudeOf;
