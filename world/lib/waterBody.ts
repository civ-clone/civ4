import Tile from '@civ-clone/core-world/Tile';

// Land and water stay where they are once a world is made.
const bodies = new WeakMap<Tile, ReadonlySet<Tile>>();

/** All the water that `tile` is part of, or none for land. */
export const waterBodyOf = (tile: Tile): ReadonlySet<Tile> => {
  const known = bodies.get(tile);

  if (known !== undefined) {
    return known;
  }

  const body = new Set<Tile>(tile.isWater() ? [tile] : []);

  // A set gives what's added to it as it's gone through, too.
  body.forEach((water) =>
    water
      .getNeighbours()
      .filter((beside) => beside.isWater())
      .forEach((beside) => body.add(beside))
  );
  [tile, ...body].forEach((water) => bodies.set(water, body));

  return body;
};

/** Each stretch of water beside `tile`. */
export const watersBy = (tile: Tile): ReadonlySet<Tile>[] => [
  ...new Set(
    tile
      .getNeighbours()
      .filter((beside) => beside.isWater())
      .map(waterBodyOf)
  ),
];

export default waterBodyOf;
