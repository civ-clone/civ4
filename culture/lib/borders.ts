import { apart } from '../../world/lib/apart';
import { cityTempers } from '../CityTemper';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { cultureOf, levelOf } from './cityCulture';
import { cultureOnTiles } from '../CultureOnTile';
import { defines } from '../../tables/defines';
import { holdTiles } from '@civ-clone/base-territory/territory';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

export type BordersGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'landMasses'
  | 'playerWorlds'
  | 'rules'
  | 'workedTiles'
>;

/** How far off a city works the land. */
const WORKED = 2;

const rings = new WeakMap<Tile, Map<number, [Tile, number][]>>();

/** The tiles as far from `centre` as culture of that level reaches, and how far each is: at least one, itself included. */
export const reachedFrom = (centre: Tile, level: number): [Tile, number][] => {
  const known = rings.get(centre) ?? new Map<number, [Tile, number][]>();

  rings.set(centre, known);

  if (!known.has(level)) {
    known.set(
      level,
      level === 0
        ? []
        : [...new Set([centre, ...centre.getSurroundingArea(level).entries()])]
            .map((tile): [Tile, number] => [
              tile,
              Math.max(1, apart(centre, tile).distance),
            ])
            .filter(([, distance]) => distance <= level)
    );
  }

  return known.get(level)!;
};

// What land is near a tile is the same for good.
const landsNear = new WeakMap<Tile, Set<LandMass | null>>();

/** Whether a city somewhere on `land` could work `tile`: far out to sea, nobody's culture is felt. */
const isWorthHolding = (
  tile: Tile,
  land: LandMass | null,
  { landMasses }: Pick<Game, 'landMasses'>
): boolean => {
  if (!landsNear.has(tile)) {
    landsNear.set(
      tile,
      new Set(
        reachedFrom(tile, WORKED)
          .filter(([near]) => near.isLand())
          .map(([near]) => landMasses.getByTile(near))
      )
    );
  }

  return landsNear.get(tile)!.has(land);
};

/** A turn of `city`'s culture is felt about it, the more the nearer and the more it makes. */
export const spreadCulture = (
  city: City,
  rate: number,
  game: BordersGame
): void => {
  if (cultureOf(city, game) <= 0) {
    return;
  }

  const level = levelOf(city, game),
    land = game.landMasses.getByTile(city.tile()),
    tiles = game.extension(cultureOnTiles);

  reachedFrom(city.tile(), level)
    .filter(([tile]) => isWorthHolding(tile, land, game))
    .forEach(([tile, distance]) =>
      tiles.add(
        tile,
        city.player(),
        (level - distance) * defines.CITY_FREE_CULTURE_GROWTH_FACTOR +
          Math.floor(rate) +
          1
      )
    );
};

/** Each player whose cities' culture reaches a tile, and the nearest of those cities. */
type Reach = Map<Player, { city: City; distance: number }>;

const reachOfAll = (cities: City[], game: BordersGame): Map<Tile, Reach> => {
  const reached = new Map<Tile, Reach>();

  cities.forEach((city) =>
    reachedFrom(city.tile(), levelOf(city, game)).forEach(
      ([tile, distance]): void => {
        const reach: Reach = reached.get(tile) ?? new Map(),
          nearest = reach.get(city.player());

        if (nearest === undefined || distance < nearest.distance) {
          reach.set(city.player(), { city, distance });
        }

        reached.set(tile, reach);
      }
    )
  );

  return reached;
};

/** Who has the most culture on `tile`, of those whose cities reach it: whoever holds it already, if it's as much as anybody's. */
const winnerOf = (
  tile: Tile,
  reach: Reach,
  game: Pick<Game, 'extension'>
): Player | null => {
  const holder = holderOf(tile);

  return game
    .extension(cultureOnTiles)
    .getByTile(tile)
    .filter((entry) => entry.value() > 0 && reach.has(entry.player()))
    .reduce<[Player | null, number]>(
      ([best, most], entry) =>
        entry.value() > most ||
        (entry.value() === most && entry.player() === holder)
          ? [entry.player(), entry.value()]
          : [best, most],
      [null, 0]
    )[0];
};

const standing = (game: BordersGame, founded?: City): City[] => [
  ...new Set([
    ...game.cities.filter((city) => !city.destroyed()),
    // It may not be there with the rest yet.
    ...(founded === undefined ? [] : [founded]),
  ]),
];

/**
 * Which city holds each tile: the nearest of whoever's culture is most felt there. One that's nobody's with the same
 *  player's on every side of it is theirs as well. A city's own tile is its own, whoever's culture is felt there.
 */
export const claims = (game: BordersGame, founded?: City): Map<Tile, City> => {
  const cities = standing(game, founded),
    held = new Map<Tile, City>();

  reachOfAll(cities, game).forEach((reach, tile) => {
    const winner = winnerOf(tile, reach, game);

    if (winner !== null) {
      held.set(tile, reach.get(winner)!.city);
    }
  });
  cities.forEach((city) => held.set(city.tile(), city));

  const enclosed = new Map<Tile, City>();

  held.forEach((_, tile) =>
    tile
      .getAdjacent()
      .filter((gap) => !held.has(gap) && !enclosed.has(gap))
      .forEach((gap) => {
        const [first, ...rest] = gap
          .getAdjacent()
          .map((beside) => held.get(beside));

        if (
          first !== undefined &&
          rest.every((other) => other?.player() === first.player())
        ) {
          enclosed.set(gap, first);
        }
      })
  );
  enclosed.forEach((city, tile) => held.set(tile, city));

  return held;
};

/** Works out everybody's borders again, and has what changed take effect. */
export const drawBorders = (game: BordersGame, founded?: City): void =>
  holdTiles(game, claims(game, founded));

/**
 * Whose culture is most felt in `city` itself, of those whose cities reach it, its owner included. They may be whoever its
 *  people would rather belong to.
 */
export const admiredIn = (city: City, game: BordersGame): Player | null => {
  const near = standing(game).filter(
    (other) =>
      Math.max(1, apart(other.tile(), city.tile()).distance) <=
      levelOf(other, game)
  );
  const reach = reachOfAll(near, game).get(city.tile());

  return reach === undefined ? null : winnerOf(city.tile(), reach, game);
};

/** The most people `city` has ever had. */
export const mostPeopleIn = (
  city: City,
  game: Pick<Game, 'cityGrowth' | 'extension'>
): number =>
  Math.max(
    game.extension(cityTempers).getByCity(city)?.mostPeople() ?? 1,
    game.cityGrowth.getByCity(city).size()
  );
