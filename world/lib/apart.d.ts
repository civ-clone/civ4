import Tile from '@civ-clone/core-world/Tile';
/**
 * How far apart two tiles are, as the game counts it where it isn't a unit's moves: the longer way, and half the
 *  shorter. And the longer way by itself, `across`, for what goes by squares about a tile. On a map with no such axes, both are the steps between.
 */
export declare const apart: (
  from: Tile,
  to: Tile
) => {
  across: number;
  distance: number;
};
export default apart;
