import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { waterBodyOf } from '../../world/lib/waterBody';

/** A stretch of land or of water, all of which can be got to from any of it. */
export interface Stretch {
  isWater: boolean;
  tiles: ReadonlySet<Tile>;
}

const known = new WeakMap<World, Stretch[]>();

/** Every stretch of land and water there is, which stay as they are once a world's made. */
export const stretchesOf = (
  world: World,
  { landMasses }: Pick<Game, 'landMasses'>
): Stretch[] => {
  const existing = known.get(world);

  if (existing !== undefined) {
    return existing;
  }

  const stretches: Stretch[] = [
    ...landMasses
      .entries()
      .map((mass) => ({ isWater: false, tiles: new Set(mass.tiles()) })),
    ...[
      ...new Set(
        world
          .entries()
          .filter((tile) => tile.isWater())
          .map(waterBodyOf)
      ),
    ].map((tiles) => ({ isWater: true, tiles })),
  ];

  known.set(world, stretches);

  return stretches;
};

export default stretchesOf;
