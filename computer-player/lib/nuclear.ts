import {
  blastOf,
  blastTiles,
  isAtWarWith,
  mayStrike,
} from '../../nuclear/lib/weapons';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../world/lib/apart';
import { attitudeLevel } from '../../diplomacy/lib/attitude';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import { defines } from '../../tables/defines';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { knownImprovement } from '../../improvements/improvementTable';
import { knownUnit, unitEntry } from '../../unit/unitTable';
import { resourceOn } from '../../resources/lib/resourceOn';

/** What makes one that goes only so far worth sending, by `harmAt`: about a city of eight's worth. */
export const WORTH_SENDING = 100;

/**
 * How much more harm than good one would do over `tile`, for `player` to send it: to its enemies' soldiers, cities and
 *  land, against its own and anybody else's. How each counts follows how the original goes about it.
 */
export const harmAt = (
  tile: Tile,
  range: number,
  player: Player,
  game: Game
): number =>
  blastTiles(tile, range).reduce((total, each) => {
    const holder = holderOf(each),
      city = game.cities.getByTile(each),
      // To spoil its own land is worse than to spoil an enemy's is good.
      side =
        holder === null
          ? 0
          : holder === player
          ? -2
          : isAtWarWith(player, holder, game)
          ? 1
          : -10,
      improved = game.tileImprovements
        .getByTile(each)
        .some((improvement) => knownImprovement(improvement) !== null),
      units = game.units
        .getByTile(each)
        .filter(
          (unit) =>
            !unit.destroyed() &&
            unitEntry(unit)?.nukeImmune !== true &&
            isSeenBy(unit, player, game.rules)
        )
        .reduce(
          (sum, unit) =>
            sum +
            (unit.player() === player
              ? -15
              : !isAtWarWith(player, unit.player(), game)
              ? -20
              : (each.isWater() ? 25 : 12) *
                (unit.damage() * 2 > defines.MAX_HIT_POINTS ? 2 : 1)),
          0
        );

    return (
      total +
      units +
      side *
        ((improved ? 10 : 0) +
          (resourceOn(each, game.terrainFeatures) === null ? 0 : 20)) +
      (city === null
        ? 0
        : Math.max(
            0,
            side * (15 * game.cityGrowth.getByCity(city).size() - 20)
          ))
    );
  }, 0);

/** How good a target `city` is for one that goes anywhere: the more, the larger it is and the more there is about it. */
const cityWorth = (city: City, range: number, game: Game): number => {
  const size = game.cityGrowth.getByCity(city).size();

  return (
    2 * size +
    Math.max(0, size - 10) +
    Math.floor(game.rng() * (size + 1)) +
    blastTiles(city.tile(), range).filter(
      (tile) =>
        resourceOn(tile, game.terrainFeatures) !== null ||
        game.tileImprovements
          .getByTile(tile)
          .some((improvement) => knownImprovement(improvement) !== null)
    ).length
  );
};

/**
 * Where `unit`'s player would send it now, if anywhere. One that goes anywhere is for the cities of an enemy its leader
 *  can't abide. One that doesn't is for whatever it would do enough harm to.
 */
export const targetFor = (unit: Unit, game: Game): Tile | null => {
  const player = unit.player(),
    range = blastOf(unit) ?? 0,
    reach = unitEntry(unit)?.airRange,
    worths: [Tile, number][] =
      reach === undefined
        ? civilizations(game.players.entries(), game.rules)
            .filter(
              (other) =>
                other !== player &&
                isAtWarWith(player, other, game) &&
                attitudeLevel(player, other, game) === 'Furious'
            )
            .flatMap((other) => game.cities.getByPlayer(other))
            .filter((city) => mayStrike(unit, city.tile(), game))
            .map((city) => [city.tile(), cityWorth(city, range, game)])
        : blastTiles(unit.tile(), reach)
            .filter((tile) => mayStrike(unit, tile, game))
            .map((tile): [Tile, number] => [
              tile,
              harmAt(tile, range, player, game),
            ])
            .filter(([, harm]) => harm >= WORTH_SENDING);

  return worths.sort(([, one], [, other]) => other - one)[0]?.[0] ?? null;
};

/** Whether `item`, which a city makes, is a nuclear weapon. */
export const isNuclear = (item: unknown): boolean =>
  typeof item === 'function' &&
  knownUnit(item as typeof Unit)?.entry.nukeRange !== undefined;

/** Whether what `UnitType` is would be any use kept in `city`: nobody moves one far yet, so somebody's city has to be in reach. */
export const isOfUseIn = (
  city: City,
  UnitType: typeof Unit,
  game: Game
): boolean => {
  const reach = knownUnit(UnitType)?.entry.airRange;

  return (
    reach === undefined ||
    game.cities
      .entries()
      .some(
        (other) =>
          other.player() !== city.player() &&
          apart(city.tile(), other.tile()).distance <= reach
      )
  );
};
