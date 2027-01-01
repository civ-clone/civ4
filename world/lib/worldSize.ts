import { WorldEntry, worlds } from '../../tables/worlds';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import World from '@civ-clone/core-world/World';

/** How many tiles each step of a world's `gridWidth` and `gridHeight` is, across and down. */
export const TILES_TO_A_STEP = 4;

const tilesOf = ({ gridHeight, gridWidth }: WorldEntry): number =>
    gridWidth * TILES_TO_A_STEP * gridHeight * TILES_TO_A_STEP,
  standard = worlds.find(({ key }) => key === 'Standard')!;

/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
export const nearestSize = (tiles: number): WorldEntry => {
  const away = (entry: WorldEntry): number =>
    Math.abs(Math.log(tilesOf(entry) / tiles));

  return worlds.reduce(
    (nearest, entry) => (away(entry) < away(nearest) ? entry : nearest),
    standard
  );
};

/** What the size of the world sets, for the one being played on: Standard's, before there is one. */
export const worldSizeOf = (landMassRegistry: LandMassRegistry): WorldEntry => {
  const world = landMassRegistry.entries()[0]?.tiles()[0]?.map() as
    | World
    | undefined;

  return world === undefined
    ? standard
    : nearestSize(world.width() * world.height());
};

export default worldSizeOf;
