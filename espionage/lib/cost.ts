import {
  hasReligion,
  isHolyCity,
  stateReligionOf,
} from '../../religion/lib/religions';
import { isWatchingFor, pointsAgainst, pointsEver } from './points';
import City from '@civ-clone/core-city/City';
import { EspionageEntry, espionage } from '../../tables/espionage';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../buildings/Buildings';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import { apart } from '../../world/lib/apart';
import { capitalOf } from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import { cultureOf } from '../../culture/lib/cityCulture';
import { defines } from '../../tables/defines';
import { routesOf } from '../../trade/lib/routes';
import { turnsStill } from '../../unit/lib/stillness';
import { workingIn } from '../../buildings/lib/buildings';

const watchfulness = espionage.find(
  ({ counterespionageMod }) => counterespionageMod !== undefined
)!;

/** How much dearer `percent` more makes what's already `modifier` percent of its price, in whole percents. */
const dearer = (modifier: number, percent: number): number =>
  Math.trunc((modifier * (100 + percent)) / 100);

/** As far apart as two tiles of this world could be. */
const farthest = (tile: Tile): number => {
  // Halfway round, where it goes round.
  const world = tile.map() as World,
    x = Math.floor(world.width() / 2),
    y = world.height() - 1;

  return Math.max(x, y) + Math.floor(Math.min(x, y) / 2);
};

/** What a city does to keep spies out, in percent of what they'd pay. */
export const guardOf = (city: City, game: Game): number =>
  workingIn(city, game).reduce(
    (total, { entry }) => total + (entry.espionageDefense ?? 0),
    0
  );

/** How much dearer what `player` would do in `city` is than elsewhere, in percent of it. */
const cityModifier = (player: Player, city: City, game: Game): number => {
  const religion = stateReligionOf(player, game),
    ours = cultureOf(city, game, player),
    theirs = cultureOf(city, game),
    believes = religion !== null && hasReligion(city, religion.entry.key, game);

  return [
    defines.ESPIONAGE_CITY_POP_EACH_MOD *
      (game.cityGrowth.getByCity(city).size() - 1),
    routesOf(city, game).some(({ city: to }) => to.player() === player)
      ? defines.ESPIONAGE_CITY_TRADE_ROUTE_MOD
      : 0,
    !believes
      ? 0
      : (stateReligionOf(city.player(), game) === religion
          ? 0
          : defines.ESPIONAGE_CITY_RELIGION_STATE_MOD) +
        (game.cities
          .getByPlayer(player)
          .some((each) => isHolyCity(each, religion!, game))
          ? defines.ESPIONAGE_CITY_HOLY_CITY_MOD
          : 0),
    -Math.trunc(
      (ours * defines.ESPIONAGE_CULTURE_MULTIPLIER_MOD) /
        Math.max(1, ours + theirs)
    ),
    guardOf(city, game),
  ].reduce(dearer, 100);
};

/** How much more it costs to do anything far from home. */
const distanceModifier = (
  player: Player,
  on: Player,
  tile: Tile,
  { selectPlot, targetsCity }: EspionageEntry,
  game: Game
): number => {
  const capital = (of: Player): Tile | null =>
      capitalOf(of, Palace, game.cityImprovements)?.tile() ?? null,
    home = capital(player),
    to = selectPlot || targetsCity ? tile : capital(on),
    most = Math.max(1, farthest(tile));

  return Math.trunc(
    (((home === null || to === null ? most : apart(home, to).distance) + most) *
      defines.ESPIONAGE_DISTANCE_MULTIPLIER_MOD) /
      most
  );
};

/** How much more it costs those who've spent less on spies than whoever they'd spy on, and less those who've spent more. */
const spendingModifier = (player: Player, on: Player, game: Game): number => {
  const ours = pointsEver(player, game),
    theirs = pointsEver(on, game);

  return Math.trunc(
    (defines.ESPIONAGE_SPENDING_MULTIPLIER * (2 * theirs + ours)) /
      Math.max(1, theirs + 2 * ours)
  );
};

/**
 * What a mission of so many points by itself costs `player` against `on`, there, by `spy` or by what they've gathered
 *  alone: less the longer a spy has lain low, and more while they're watched for.
 */
export const priceAt = (
  mission: EspionageEntry,
  player: Player,
  on: Player,
  tile: Tile,
  spy: Unit | null,
  game: Game
): ((base: number) => number) => {
  const city = mission.targetsCity ? game.cities.getByTile(tile) : null,
    modifier = [
      distanceModifier(player, on, tile, mission, game) - 100,
      spy === null
        ? 0
        : -turnsStill(spy, game) *
          defines.ESPIONAGE_EACH_TURN_UNIT_COST_DECREASE,
      spendingModifier(player, on, game) - 100,
      isWatchingFor(on, player, game)
        ? (watchfulness.counterespionageMod ?? 100) - 100
        : 0,
    ].reduce(dearer, city === null ? 100 : cityModifier(player, city, game));

  return (base) => Math.max(0, Math.trunc((base * modifier) / 100));
};

/** Whether `player` has gathered as much as `cost` against `on`. Having none at all is never enough. */
export const canAfford = (
  player: Player,
  on: Player,
  cost: number,
  game: Pick<Game, 'extension'>
): boolean => pointsAgainst(player, on, game) >= Math.max(1, cost);
