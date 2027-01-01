import Tile from '@civ-clone/core-world/Tile';

/**
 * How far apart two tiles are, as the game counts it where it isn't a unit's moves: the longer way, and half the
 *  shorter. And the longer way by itself, `across`, for what goes by squares about a tile. On a map with no such axes, both are the steps between.
 */
export const apart = (
  from: Tile,
  to: Tile
): { across: number; distance: number } => {
  const delta = from
    .map()
    .topology()
    .logicalDelta?.(from.x(), from.y(), to.x(), to.y());

  if (!delta) {
    const steps = Math.ceil(from.distanceFrom(to));

    return { across: steps, distance: steps };
  }

  const [longer, shorter] = delta.map(Math.abs).sort((a, b) => b - a);

  return { across: longer, distance: longer + Math.floor(shorter / 2) };
};

export default apart;
