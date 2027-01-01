import {
  earnGreatGeneralPoints,
  greatGeneralPointsOf,
} from '@civ-clone/base-great-general/greatGenerals';
import City from '@civ-clone/core-city/City';
import { Food, Trade } from '../../city/Yields';
import { Game } from '@civ-clone/core-game';
import { GreatGeneral } from '@civ-clone/core-great-person/Kinds';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../../world/Yields';
import Tile from '@civ-clone/core-world/Tile';
import { defines } from '../../tables/defines';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { thresholdOf } from '@civ-clone/core-great-person/greatPeople';
import { traitTotal } from '../../civilizations/lib/traits';
import { workingFor } from '../../buildings/lib/buildings';

/** What `learnt` in a battle at `tile` is worth towards `player`'s next Great General: more for some leaders, and twice as much on
 *  their own land, or more by a wonder. */
export const generalPoints = (
  player: Player,
  learnt: number,
  tile: Tile,
  game: Game
): number =>
  Math.floor(
    (learnt *
      (100 +
        traitTotal(
          player,
          ({ greatGeneralRateModifier }) => greatGeneralRateModifier
        ) +
        (holderOf(tile) === player
          ? workingFor(player, game).reduce(
              (total, { entry }) =>
                total + (entry.domesticGreatGeneralRateModifier ?? 0),
              defines.COMBAT_EXPERIENCE_IN_BORDERS_PERCENT
            )
          : 0))) /
      100
  );

/** Where `player`'s next Great General is born: by chance, but likelier the more people a city has, and the more it makes. */
export const birthplaceFor = (player: Player, game: Game): City | null => {
  const cities = game.cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed()),
    worth = cities.map((city) => {
      const yields = city.yields(),
        size = game.cityGrowth.getByCity(city).size();

      return [
        // Before anybody's eaten.
        reduceYield(yields, Food) +
          size * defines.FOOD_CONSUMPTION_PER_POPULATION,
        reduceYield(yields, Production),
        reduceYield(yields, Trade),
        size,
      ];
    }),
    // First of them all is 1.
    rank = (index: number, by: number): number =>
      1 +
      worth.filter(
        (each, other) =>
          each[by] > worth[index][by] ||
          (each[by] === worth[index][by] && other < index)
      ).length;

  return cities.reduce<[City | null, number]>(
    (best, city, index) => {
      const value =
        4 * Math.floor(game.rng() * cities.length) +
        worth[index].reduce((total, _, by) => total + rank(index, by), 0);

      return value < best[1] ? [city, value] : best;
    },
    [null, Infinity]
  )[0];
};

/** `player` has learnt that much from a battle against somebody of `against`'s at `tile`, of which Great Generals come. */
export const learnOfBattle = (
  player: Player,
  against: Player,
  learnt: number,
  tile: Tile,
  game: Game
): void => {
  if (isBarbarian(player) || isBarbarian(against)) {
    return;
  }

  const points = generalPoints(player, learnt, tile, game),
    born =
      greatGeneralPointsOf(player, game) + points >=
      thresholdOf(player, GreatGeneral, game);

  earnGreatGeneralPoints(
    player,
    points,
    'battle',
    born ? birthplaceFor(player, game)?.tile() ?? null : null,
    game,
    { here: false }
  );
};
