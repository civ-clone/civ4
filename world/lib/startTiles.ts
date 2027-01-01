import { Food, Production, Trade } from '../Yields';
import { Grassland, Plains } from '../Terrains';
import { isHill, isOnRiver, isPeak } from './onTile';
import { Game } from '@civ-clone/core-game';
import LandMass from '@civ-clone/core-world/LandMass';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import { apart } from './apart';
import { defines } from '../../tables/defines';
import { isLake } from './freshWater';
import { nearestSize } from './worldSize';
import { startTileAllowed } from '@civ-clone/core-world-generator/Rules/StartTileAllowed';

/** How many tiles a city works, its own among them. */
const CITY_TILES = 21;

/** What a tile's food, production and commerce are each worth to somebody choosing where to live. */
const WORTH: [typeof Food | typeof Production | typeof Trade, number][] = [
  [Food, 4],
  [Production, 3],
  [Trade, 1],
];

/** How much better, in percent, somewhere by the sea is, and by a river or a lake, and on a hill. */
const BY_SEA = 20,
  BY_FRESH_WATER = 20,
  ON_HILL = 5;

/** How much of what's around it poor ground is worth, in percent: somewhere to start once the good is taken. */
const POOR = 1;

interface Land {
  tiles: Tile[];
  worth: number;
}

interface Survey {
  lands: Land[];
  /** How good a place to start each tile is. */
  sites: Map<Tile, number>;
}

const surveys = new WeakMap<World, Survey>();

const surveyOf = (
  world: World,
  { terrainFeatures }: Pick<Game, 'terrainFeatures'>
): Survey => {
  const known = surveys.get(world);

  if (known !== undefined) {
    return known;
  }

  const makes = new Map<Tile, number>(
      world.entries().map((tile) => [tile, tile.score(null, WORTH as any)])
    ),
    sites = new Map<Tile, number>(),
    lands = world.landMasses().map((mass: LandMass): Land => {
      const tiles = mass.tiles();

      tiles
        .filter((tile) => !isPeak(tile))
        .forEach((tile): void => {
          const waters = tile.getNeighbours().filter((each) => each.isWater()),
            isGood = [Grassland, Plains].some(
              (Ground) => tile.terrain() instanceof Ground
            ),
            lake = waters.some((each) => isLake(each)),
            around = tile
              .getSurroundingArea()
              .entries()
              .reduce((total, each) => total + makes.get(each)!, 0);

          sites.set(
            tile,
            // Never quite nothing.
            ((around + 1) *
              (isGood ? 1 : POOR / 100) *
              (100 +
                (waters.some((each) => !isLake(each)) ? BY_SEA : 0) +
                (lake || isOnRiver(tile, terrainFeatures)
                  ? BY_FRESH_WATER
                  : 0) +
                (isHill(tile, terrainFeatures) ? ON_HILL : 0))) /
              100
          );
        });

      return {
        tiles,
        worth: tiles.reduce((total, tile) => total + makes.get(tile)! + 1, 0),
      };
    }),
    survey = { lands, sites };

  surveys.set(world, survey);

  return survey;
};

/** How good a place for a city `tile` is by what's around it, before anything's been done to the land: next to nothing for poor ground. */
export const siteWorth = (
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
): number => surveyOf(tile.map() as World, game).sites.get(tile) ?? 0;

/** How far apart people should start, by how much land there is for each of `players` to have a world's share of cities on. */
export const startingRange = (world: World, players: number): number => {
  const land = world.entries().filter((tile) => tile.isLand()).length,
    across = Math.max(
      Math.floor(world.width() / 2),
      Math.floor(world.height() / 2)
    ),
    { targetNumCities } = nearestSize(world.width() * world.height()),
    each = Math.floor(land / (targetNumCities * Math.max(1, players)));

  return Math.max(
    defines.MIN_CIV_STARTING_DISTANCE,
    Math.floor(
      (Math.floor(((across + 10) * defines.STARTING_DISTANCE_PERCENT) / 100) *
        each) /
        CITY_TILES
    ) + Math.min(Math.floor((world.landMasses().length + 1) / 2), players)
  );
};

/**
 * Where the next player starts: on the land with the most to go round for those already `used` on it and one more, the
 *  best place there by what's around it and how far it is from everybody else. `undefined` when there's nowhere.
 */
export const startTileFor = (
  world: World,
  used: Tile[],
  game: Pick<Game, 'goodyHuts' | 'players' | 'rules' | 'terrainFeatures'>
): Tile | undefined => {
  const { lands, sites } = surveyOf(world, game),
    range = startingRange(world, game.players.entries().length),
    free = (tile: Tile): boolean =>
      sites.has(tile) &&
      !used.includes(tile) &&
      game.goodyHuts.getByTile(tile) === null &&
      startTileAllowed(tile, game.rules),
    bestOf = (tiles: Tile[], worth: (tile: Tile) => number) =>
      tiles.reduce<[Tile | undefined, number]>(
        ([best, most], tile) => {
          const value = worth(tile);

          return value > most ? [tile, value] : [best, most];
        },
        [undefined, -1]
      )[0];

  return lands
    .map(({ tiles, worth }): [Tile[], number] => {
      const there = used.filter((tile) => tiles.includes(tile)).length + 1;

      return [
        tiles,
        (((worth / there) * Math.min(CITY_TILES + 1, tiles.length + 1)) /
          (CITY_TILES + 1)) *
          (there <= 2 ? 4 / 3 : 1),
      ];
    })
    .sort(([, one], [, other]) => other - one)
    .reduce<Tile | undefined>(
      (found, [tiles]) =>
        found ??
        bestOf(tiles.filter(free), (tile) =>
          used.reduce(
            (value, other) =>
              value *
              Math.min(
                1,
                apart(tile, other).across /
                  range /
                  (tiles.includes(other) ? 1 : 3 / 4)
              ),
            sites.get(tile)!
          )
        ),
      undefined
    );
};

export default startTileFor;
