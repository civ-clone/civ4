import { landMassesOf } from './landMasses';
import { isHill, isPeak } from './onTile';
import { River } from '../TerrainFeatures';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { defines } from '../../tables/defines';
import { hasFreshWater, isLake } from './freshWater';

// Rivers run along the edges of tiles, from corner to corner. A corner is named here by the tile south-east of it: the
//  tile whose north-western corner it is. So this is for the square grid, the only one the game's worlds are on.
type Direction = 'n' | 'e' | 's' | 'w';

const opposite: { [direction in Direction]: Direction } = {
  n: 's',
  e: 'w',
  s: 'n',
  w: 'e',
};

/** One step along an edge: which way it goes, the corner it comes to, and a tile with the edge, by its direction across it. */
interface Step {
  way: Direction;
  to: Tile;
  tile: Tile;
  edge: Direction;
}

/** A river, from where it rises. */
export interface Course {
  source: Tile;
  steps: Step[];
}

/** The steps from `corner` along each of the edges that meet there. */
const stepsFrom = (corner: Tile): Step[] => {
  const north = corner.neighbour('n'),
    east = corner.neighbour('e'),
    south = corner.neighbour('s'),
    west = corner.neighbour('w');

  return [
    ...(east === null
      ? []
      : [{ way: 'e' as const, to: east, tile: corner, edge: 'n' as const }]),
    ...(south === null
      ? []
      : [{ way: 's' as const, to: south, tile: corner, edge: 'w' as const }]),
    ...(west === null
      ? []
      : [{ way: 'w' as const, to: west, tile: west, edge: 'n' as const }]),
    ...(north === null
      ? []
      : [{ way: 'n' as const, to: north, tile: north, edge: 'w' as const }]),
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

const shuffled = <Item>(items: Item[], random: () => number): Item[] =>
  items
    .map((item): [number, Item] => [random(), item])
    .sort(([a], [b]) => a - b)
    .map(([, item]) => item);

// How high the ground about a corner counts as: each tile for what it is and for no reason at all, so that rivers wind.
const HILL = 2,
  PEAK = 5,
  WINDING = 4;

const heightsOf = (
  tiles: Tile[],
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): Map<Tile, number> =>
  new Map<Tile, number>(
    tiles.map((corner) => [
      corner,
      around(corner).reduce(
        (total, tile) =>
          total +
          (isPeak(tile)
            ? PEAK
            : isHill(tile, terrainFeatureRegistry)
            ? HILL
            : 0),
        1 + Math.floor(randomNumberGenerator() * WINDING)
      ),
    ])
  );

/**
 * The way down to the sea from each corner: the step that costs least to go on by, over low ground rather than high. So
 *  rivers from either side of a valley come together in it.
 */
const waysDown = (
  corners: Tile[],
  heights: Map<Tile, number>
): Map<Tile, Step> => {
  const down = new Map<Tile, Step>(),
    settled = new Set<Tile>(),
    // Those reached for each cost so far, as every cost is a small whole number.
    reached: Tile[][] = [
      corners.filter((corner) =>
        around(corner).some((tile) => tile.isWater() && !isLake(tile))
      ),
    ],
    least = new Map<Tile, number>(reached[0].map((corner) => [corner, 0]));

  for (let total = 0; total < reached.length; total++) {
    for (const corner of reached[total] ?? []) {
      if (settled.has(corner)) {
        continue;
      }

      settled.add(corner);

      stepsFrom(corner).forEach(({ edge, tile, to, way }) => {
        const further = total + heights.get(to)!;

        if (further < (least.get(to) ?? Infinity)) {
          least.set(to, further);
          down.set(to, { way: opposite[way], to: corner, tile, edge });
          (reached[further] ??= []).push(to);
        }
      });
    }
  }

  return down;
};

/**
 * Lays `world`'s rivers. Where they rise is the game's: first by every hill and Peak with no fresh water or sea too near,
 *  then by some of the other land away from the sea, and then, for a continent that hasn't had an edge for so many of
 *  its tiles, nearer than that. Each wanders over the lowest ground until it comes to the sea, a lake or another river. Returns each of them.
 */
export const layRivers = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): Course[] => {
  if (world.topologyId() !== 'square') {
    return [];
  }

  const tiles = world.entries() as Tile[],
    heights = heightsOf(tiles, terrainFeatureRegistry, randomNumberGenerator),
    down = waysDown(tiles, heights),
    rivered = new Set<Tile>(),
    rivers: Course[] = [],
    atWater = (corner: Tile): boolean =>
      around(corner).some((tile) => tile.isWater()),
    continents = new Map<Tile, { tiles: number; edges: number }>(),
    near = (tile: Tile, range: number, is: (tile: Tile) => boolean): boolean =>
      (tile.getSurroundingArea(range).entries() as Tile[]).some(is),
    fresh = (tile: Tile): boolean =>
      hasFreshWater(tile, terrainFeatureRegistry),
    high = (tile: Tile): boolean =>
      isPeak(tile) || isHill(tile, terrainFeatureRegistry),
    short = (tile: Tile): boolean => {
      const { edges, tiles } = continents.get(tile)!;

      return edges < Math.floor(tiles / defines.PLOTS_PER_RIVER_EDGE) + 1;
    },
    // Each corner of `tile`, by the tile it's named for.
    cornersOf = (tile: Tile): Tile[] =>
      [
        tile,
        tile.neighbour('e'),
        tile.neighbour('s'),
        tile.neighbour('se'),
      ].filter((corner): corner is Tile => corner !== null),
    rise = (tile: Tile): void => {
      const inland = cornersOf(tile).filter((corner) => !atWater(corner)),
        source = inland[Math.floor(randomNumberGenerator() * inland.length)],
        river: Step[] = [],
        // Where it's been, in order, so it doesn't cross itself.
        been = [source];
      let corner = source,
        first: Direction | null = null,
        wandering = true;

      while (corner !== undefined && !atWater(corner) && !rivered.has(corner)) {
        // It goes on to the lowest ground beside it, but never back the way it first set out.
        const from: Tile = corner,
          lowest: Step | undefined = shuffled(
            // So that on level ground it goes no way more than another.
            stepsFrom(from),
            randomNumberGenerator
          )
            .filter(
              ({ to, way }) =>
                wandering &&
                !been.includes(to) &&
                (first === null || way !== opposite[first])
            )
            .sort((a, b) => heights.get(a.to)! - heights.get(b.to)!)[0],
          // With nowhere left to wander, it's the quickest way to the sea from there.
          step: Step | undefined = lowest ?? down.get(from);

        if (step === undefined) {
          return;
        }

        wandering = lowest !== undefined;
        first ??= step.way;
        river.push(step);
        corner = step.to;

        // Come back to where it was, it didn't go round.
        if (been.includes(corner)) {
          river.length = been.indexOf(corner);
          been.length = river.length + 1;
        } else {
          been.push(corner);
        }
      }

      if (river.length === 0) {
        return;
      }

      [source, ...river.map(({ to }) => to)].forEach((crossing) =>
        rivered.add(crossing)
      );
      river.forEach(({ tile, edge }) =>
        runAlong(tile, edge, terrainFeatureRegistry)
      );
      rivers.push({ source, steps: river });
      continents.get(tile)!.edges += river.length;
    };

  landMassesOf(world).forEach((body) => {
    const continent = { tiles: body.size, edges: 0 };

    body.forEach((tile) => continents.set(tile, continent));
  });

  const land = tiles.filter((tile) => tile.isLand());

  (
    [
      [1, high],
      [1, (tile) => !tile.isCoast() && randomNumberGenerator() * 8 < 1],
      [2, (tile) => high(tile) && short(tile)],
      [2, short],
    ] as [number, (tile: Tile) => boolean][]
  ).forEach(([nearer, mayRise]) =>
    shuffled(land, randomNumberGenerator).forEach((tile) => {
      if (
        mayRise(tile) &&
        !near(tile, defines.RIVER_SOURCE_MIN_SEAWATER_RANGE / nearer, (other) =>
          other.isWater()
        ) &&
        !near(tile, defines.RIVER_SOURCE_MIN_RIVER_RANGE / nearer, fresh)
      ) {
        rise(tile);
      }
    })
  );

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
