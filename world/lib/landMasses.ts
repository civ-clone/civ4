import LandMass from '@civ-clone/core-world/LandMass';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';

/** Each stretch of `world`'s land and each of its water, whichever way its tiles touch. */
export const bodiesOf = (world: World): Set<Tile>[] => {
  const seen = new Set<Tile>();

  return (world.entries() as Tile[]).flatMap((start) => {
    if (seen.has(start)) {
      return [];
    }

    const body = new Set<Tile>([start]);

    for (const tile of body) {
      seen.add(tile);
      tile
        .getNeighbours()
        .filter((beside) => beside.isWater() === start.isWater())
        .forEach((beside) => body.add(beside));
    }

    return [body];
  });
};

/** Each stretch of `world`'s land. */
export const landMassesOf = (world: World): Set<Tile>[] =>
  bodiesOf(world).filter((body) => [...body][0].isLand());

/** Works out `world`'s land masses again, as they were before its lakes were filled and others added. */
export const surveyLand = (
  world: World,
  landMassRegistry: LandMassRegistry
): void => {
  landMassRegistry.unregister(
    ...landMassRegistry
      .entries()
      .filter((mass) => (mass.tiles()[0]?.map() as unknown) === world)
  );
  landMassRegistry.register(
    ...landMassesOf(world).map((body) => new LandMass([...body]))
  );
};

export default surveyLand;
