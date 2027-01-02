import { Gold } from '../../city/Yields';
import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { corporationCalled, corporations, isRival } from '../corporationTable';
import {
  corporationsIn,
  isActiveIn,
  isLetIn,
  mayOpenIn,
  openIn,
} from './corporations';
import { defines } from '../../tables/defines';
import { inflationFor } from '../../treasury/lib/costs';
import { unitEntry } from '../../unit/unitTable';

/** What it costs `player` to open a branch of `corporation` in `city`: more abroad, and to take the place of a rival. */
export const openingCost = (
  player: Player,
  city: City,
  corporation: CorporationEntry,
  game: Game
): number =>
  corporationsIn(city, game)
    .filter(
      (other) => isRival(corporation, other) && isActiveIn(city, other, game)
    )
    .reduce(
      (cost, { spreadFactor }) =>
        Math.floor((cost * (100 + spreadFactor)) / 100),
      Math.floor(
        (Math.floor(
          (corporation.spreadCost * (100 + inflationFor(player, game))) / 100
        ) *
          (city.player() === player
            ? 100
            : defines.CORPORATION_FOREIGN_SPREAD_COST_PERCENT)) /
          100
      )
    );

/** How likely `unit` is to have `corporation` take hold in `city`, in a hundred: less abroad, and the more others are there. */
export const openingChance = (
  unit: Unit,
  city: City,
  corporation: CorporationEntry,
  game: Pick<Game, 'extension'>
): number => {
  const chance = unitEntry(unit)?.corporationSpreads?.[corporation.key] ?? 0,
    own = city.player() === unit.player() ? chance : Math.floor(chance / 2),
    all = corporations.length;

  return (
    own +
    Math.floor(((all - corporationsIn(city, game).length) * (100 - own)) / all)
  );
};

/** The corporation `unit` works for, or nothing for anybody who's no Executive. */
export const employerOf = (unit: Unit): CorporationEntry | null => {
  const [key] = Object.keys(unitEntry(unit)?.corporationSpreads ?? {});

  return key === undefined ? null : corporationCalled(key);
};

/** Whether `unit` could open a branch of theirs in `city`, if its player has the gold for it. */
export const mayOpen = (unit: Unit, city: City, game: Game): boolean => {
  const corporation = employerOf(unit);

  return (
    corporation !== null &&
    isLetIn(unit.player(), corporation, game) &&
    mayOpenIn(city, corporation, game)
  );
};

/** `unit` sets about opening a branch in the city they're in. It's paid for and they're spent, whatever comes of it. */
export const openBranch = (unit: Unit, game: Game): boolean => {
  const city = game.cities.getByTile(unit.tile()),
    corporation = employerOf(unit);

  if (
    unit.destroyed() ||
    city === null ||
    corporation === null ||
    !mayOpen(unit, city, game)
  ) {
    return false;
  }

  const player = unit.player(),
    treasury = game.playerTreasuries.getByPlayerAndType(player, Gold),
    cost = openingCost(player, city, corporation, game);

  if (treasury.value() < cost) {
    return false;
  }

  const opens =
    Math.floor(game.rng() * 100) < openingChance(unit, city, corporation, game);

  treasury.subtract(cost);

  if (opens) {
    openIn(city, corporation, game);
  }

  game.engine.emit('corporation:mission', unit, city, corporation.key, opens);
  unit.destroy();

  return true;
};

export default openBranch;
