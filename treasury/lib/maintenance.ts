import { vassalsOf } from '../../vassals/lib/vassals';
import { buildingsIn, workingIn } from '../../buildings/lib/buildings';
import { civicTotal } from '../../civics/lib/civics';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../buildings/Buildings';
import World from '@civ-clone/core-world/World';
import { apart } from '../../world/lib/apart';
import { branchesCost } from '../../corporations/lib/upkeep';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { defines } from '../../tables/defines';
import { inDisorder } from '../../city/lib/inDisorder';
import { isCelebrating } from '../../happiness/lib/celebration';
import { levelOf } from '../../difficulty/level';
import { worldSizeOf } from '../../world/lib/worldSize';

/** The furthest apart two tiles of `world` can be, as `apart` counts it. */
export const furthestApart = (world: World): number => {
  const sides = [
    world.wrapsX() ? Math.floor(world.width() / 2) : world.width() - 1,
    world.wrapsY() ? Math.floor(world.height() / 2) : world.height() - 1,
  ];

  return Math.max(1, Math.max(...sides) + Math.floor(Math.min(...sides) / 2));
};

/** `amount` by each of `percents` in turn, rounded down each time. */
const times = (amount: number, ...percents: number[]): number =>
  percents.reduce(
    (total, percent) => Math.floor((total * percent) / 100),
    amount
  );

/**
 * What a city costs for being far off: from the nearest of its player's seats of government, or from whichever of their
 *  cities is the furthest, if that's less.
 */
const distanceIn = (city: City, size: number, game: Game): number => {
  const world = city.tile().map(),
    furthest = furthestApart(world),
    worldSize = worldSizeOf(game.landMasses),
    level = levelOf(city.player(), game.difficulty, game.clients),
    byCivics = civicTotal(
      city.player(),
      ({ distanceMaintenanceModifier }) => distanceMaintenanceModifier,
      game
    ),
    costs = game.cities.getByPlayer(city.player()).map((other) => ({
      cost: Math.floor(
        times(
          Math.floor(
            (100 *
              defines.MAX_DISTANCE_CITY_MAINTENANCE *
              apart(city.tile(), other.tile()).distance *
              (size + 7)) /
              10
          ),
          Math.max(0, 100 + byCivics),
          worldSize.distanceMaintenancePercent,
          level.distanceMaintenancePercent
        ) / furthest
      ),
      governs: buildingsIn(other, game).some(
        ({ entry }) => entry.governmentCenter
      ),
    }));

  return Math.min(
    Math.max(0, ...costs.map(({ cost }) => cost)),
    ...costs.filter(({ governs }) => governs).map(({ cost }) => cost)
  );
};

/** What it costs for how many cities its player has, and those who serve them. */
const numbersIn = (city: City, size: number, game: Game): number => {
  const level = levelOf(city.player(), game.difficulty, game.clients);

  return Math.min(
    level.maxNumCitiesMaintenance * 100,
    [city.player(), ...vassalsOf(city.player(), game)].reduce(
      (total, player) => total + game.cities.getByPlayer(player).length,
      0
    ) *
      times(
        Math.floor((100 * (size + 17)) / 18),
        worldSizeOf(game.landMasses).numCitiesMaintenancePercent,
        level.numCitiesMaintenancePercent
      )
  );
};

/** And what it costs to be overseas, by how many more they have on the same land. */
const coloniesIn = (
  city: City,
  size: number,
  distance: number,
  game: Game
): number => {
  const capital = capitalOf(city.player(), Palace, game.cityImprovements),
    landOf = (other: City) => game.landMasses.getByTile(other.tile()),
    here = landOf(city);

  if (capital !== null && landOf(capital) === here) {
    return 0;
  }

  const level = levelOf(city.player(), game.difficulty, game.clients),
    others =
      game.cities
        .getByPlayer(city.player())
        .filter((other) => landOf(other) === here).length - 1,
    cost =
      others *
      times(
        Math.floor((100 * (size + 17)) / 18),
        worldSizeOf(game.landMasses).colonyMaintenancePercent,
        level.colonyMaintenancePercent
      );

  return Math.min(
    Math.floor((cost * cost) / 100),
    Math.floor((level.maxColonyMaintenance * distance) / 100)
  );
};

/** In percent, how much of what `city` would cost by itself it does, for what's been built there. */
export const maintenancePercent = (city: City, game: Game): number =>
  Math.max(
    0,
    workingIn(city, game).reduce(
      (total, { entry }) => total + (entry.maintenanceModifier ?? 0),
      100
    )
  );

/** What `city` costs its player a turn, in hundredths of a gold: nothing while it does nothing, or is celebrating. */
export const maintenanceOf = (city: City, game: Game): number => {
  if (isCelebrating(city, game) || inDisorder(city, [], game)) {
    return 0;
  }

  const size = game.cityGrowth.getByCity(city).size(),
    distance = distanceIn(city, size, game);

  return times(
    distance +
      numbersIn(city, size, game) +
      coloniesIn(city, size, distance, game) +
      branchesCost(city, game),
    maintenancePercent(city, game)
  );
};

export default maintenanceOf;
