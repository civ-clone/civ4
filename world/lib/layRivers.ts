import { isHill, isPeak } from './onTile';
import { River } from '../TerrainFeatures';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { defines } from '../../tables/defines';
import { isLake } from './freshWater';

// Rivers run along the edges of tiles, from corner to corner. A corner is named here by the tile south-east of it: the
//  tile whose north-western corner it is. So this is for the square grid, the only one the game's worlds are on.
type Direction = 'n' | 'e' | 's' | 'w';

const opposite: { [direction in Direction]: Direction } = {
  n: 's',
  e: 'w',
  s: 'n',
  w: 'e',
};

/** One step along an edge: the corner it comes to, and a tile with the edge, by its direction across it. */
interface Step {
  to: Tile;
  tile: Tile;
  edge: Direction;
}

/** The steps from `corner` along each of the edges that meet there. */
const stepsFrom = (corner: Tile): Step[] => {
  const north = corner.neighbour('n'),
    east = corner.neighbour('e'),
    south = corner.neighbour('s'),
    west = corner.neighbour('w');

  return [
    ...(east === null ? [] : [{ to: east, tile: corner, edge: 'n' as const }]),
    ...(south === null
      ? []
      : [{ to: south, tile: corner, edge: 'w' as const }]),
    ...(west === null ? [] : [{ to: west, tile: west, edge: 'n' as const }]),
    ...(north === null ? [] : [{ to: north, tile: north, edge: 'w' as const }]),
  ];
};

/** The tiles that meet at `corner`. */
const around = (corner: Tile): Tile[] =>
  [
    corner,
    corner.neighbour('n'),
    corner.neighbour('w'),
    corner.neighbour('nw'),
  ].filter((tile): tile is Tile => tile !== null);

/** How many steps each corner is from a source in `from`, as far as `most`. */
const stepsAway = (
  from: Iterable<Tile>,
  most = Infinity
): Map<Tile, number> => {
  const away = new Map<Tile, number>([...from].map((corner) => [corner, 0]));

  for (const [corner, distance] of away) {
    if (distance < most) {
      stepsFrom(corner)
        .filter(({ to }) => !away.has(to))
        .forEach(({ to }) => away.set(to, distance + 1));
    }
  }

  return away;
};

/**
 * Lays `world`'s rivers, as the game says how many: an edge for so many tiles of land, each river rising no nearer than
 *  so far from the sea and from another river. They rise by a Peak where they can, by a Hill otherwise, and anywhere
 *  after that. One runs ever nearer the sea, or as near, until it's there or meets another. Returns each river's steps.
 */
export const layRivers = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): Step[][] => {
  if (world.topologyId() !== 'square') {
    return [];
  }

  const corners = world.entries() as Tile[],
    land = corners.filter((tile) => tile.isLand()).length,
    wanted = Math.floor(land / defines.PLOTS_PER_RIVER_EDGE),
    // Corners at the water's edge, where a river ends, a lake's among them, and how far every other is from them.
    shore = new Set(
      corners.filter((corner) => around(corner).some((tile) => tile.isWater()))
    ),
    toWater = stepsAway(shore),
    fromSea = stepsAway(
      [...shore].filter((corner) =>
        around(corner).some((tile) => tile.isWater() && !isLake(tile))
      ),
      defines.RIVER_SOURCE_MIN_SEAWATER_RANGE
    ),
    rivered = new Set<Tile>(),
    rivers: Step[][] = [],
    shuffled = <Item>(items: Item[]): Item[] =>
      items
        .map((item): [number, Item] => [randomNumberGenerator(), item])
        .sort(([a], [b]) => a - b)
        .map(([, item]) => item),
    inland = corners.filter(
      (corner) => !fromSea.has(corner) && !shore.has(corner)
    ),
    height = (corner: Tile): number =>
      around(corner).some(isPeak)
        ? 2
        : around(corner).some((tile) => isHill(tile, terrainFeatureRegistry))
        ? 1
        : 0,
    sources = shuffled(inland)
      .map((corner): [number, Tile] => [height(corner), corner])
      .sort(([a], [b]) => b - a)
      .map(([, corner]) => corner);
  let laid = 0;

  for (const source of sources) {
    if (laid >= wanted) {
      break;
    }

    if (
      rivered.size > 0 &&
      [
        ...stepsAway([source], defines.RIVER_SOURCE_MIN_RIVER_RANGE).keys(),
      ].some((corner) => rivered.has(corner))
    ) {
      continue;
    }

    const river: Step[] = [],
      crossed = new Set<Tile>([source]);
    let corner = source;

    while (!shore.has(corner) && !rivered.has(corner)) {
      const onward = stepsFrom(corner).filter(
          ({ to }) =>
            !crossed.has(to) &&
            (toWater.get(to) ?? Infinity) <= (toWater.get(corner) ?? Infinity)
        ),
        step = onward[Math.floor(randomNumberGenerator() * onward.length)];

      if (step === undefined) {
        break;
      }

      river.push(step);
      crossed.add(step.to);
      corner = step.to;
    }

    // It came to nothing: turned in on itself.
    if (!shore.has(corner) && !rivered.has(corner)) {
      continue;
    }

    crossed.forEach((crossing) => rivered.add(crossing));
    river.forEach(({ tile, edge }) => {
      runAlong(tile, edge, terrainFeatureRegistry);
    });
    rivers.push(river);
    laid += river.length;
  }

  return rivers;
};

/** Has a river run along `tile`'s `edge`: on both sides of it. */
export const runAlong = (
  tile: Tile,
  edge: Direction,
  terrainFeatureRegistry: TerrainFeatureRegistry
): void =>
  (
    [
      [tile, edge],
      [tile.neighbour(edge), opposite[edge]],
    ] as [Tile | null, Direction][]
  ).forEach(([side, direction]) => {
    if (side === null) {
      return;
    }

    const river = terrainFeatureRegistry
      .getByTerrain(side.terrain())
      .find((feature): feature is River => feature instanceof River);

    if (river) {
      river.addEdge(direction);
    } else {
      terrainFeatureRegistry.register(new River(side.terrain(), [direction]));
    }

    side.clearYieldCache(null);
  });

export default layRivers;
