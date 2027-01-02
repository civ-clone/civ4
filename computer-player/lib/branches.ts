import {
  corporationsIn,
  isLetIn,
  isRivalsSeat,
  isRunBy,
  madeIn,
  suppliesIn,
} from '../../corporations/lib/corporations';
import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import {
  corporationCalled,
  isRival,
} from '../../corporations/corporationTable';
import { foundedCorporations } from '../../corporations/FoundedCorporation';
import { inflationFor } from '../../treasury/lib/costs';
import { branchCost, branchesCost } from '../../corporations/lib/upkeep';
import { maintenancePercent } from '../../treasury/lib/maintenance';

/** What each thing a branch makes is worth beside a gold, where it isn't as much. */
const WORTH: { [kind: string]: number } = {
  culture: 0.3,
  food: 1.5,
  production: 1.5,
};

/** What of `amount`, in hundredths of a gold, `city` really costs its player: less what's been built there saves, and more as everything gets dearer. */
const paidFor = (city: City, amount: number, game: Game): number =>
  (amount *
    maintenancePercent(city, game) *
    (100 + inflationFor(city.player(), game))) /
  1000000;

/** What all the branches in `player`'s cities cost them a turn. */
export const paidForBranches = (player: Player, game: Game): number =>
  game.cities
    .getByPlayer(player)
    .reduce(
      (total, city) => total + paidFor(city, branchesCost(city, game), game),
      0
    );

/**
 * What a branch of `corporation` in `city` would be worth to its player a turn, in about as much as a gold is, less what it costs: more for
 *  whoever `runs` it. Ours.
 */
export const branchWorth = (
  city: City,
  corporation: CorporationEntry,
  game: Game,
  runs: boolean = isRunBy(city.player(), corporation, game)
): number =>
  suppliesIn(city, corporation, game) === 0
    ? 0
    : Object.entries(madeIn(city, corporation, game)).reduce(
        (total, [kind, amount]) => total + amount * (WORTH[kind] ?? 1),
        0
      ) +
      (runs ? corporation.headquarterCommerces.gold : 0) -
      paidFor(city, branchCost(city, corporation, game), game);

/**
 * What `player` would be the better for a turn with a branch of `corporation` in `city`, theirs or another's: less what
 *  those it'd drive out are worth to them. So nobody changes one for another and back. Nothing, where it couldn't open.
 */
export const branchGain = (
  player: Player,
  city: City,
  corporation: CorporationEntry,
  game: Game,
  runs: boolean = isRunBy(player, corporation, game)
): number => {
  if (
    suppliesIn(city, corporation, game) === 0 ||
    isRivalsSeat(city, corporation, game)
  ) {
    return 0;
  }

  const worth = (each: CorporationEntry, isTheirs: boolean): number =>
    city.player() === player
      ? branchWorth(city, each, game, isTheirs)
      : isTheirs
      ? each.headquarterCommerces.gold
      : 0;

  return corporationsIn(city, game)
    .filter(
      (other) =>
        isRival(corporation, other) && isLetIn(city.player(), other, game)
    )
    .reduce(
      (gain, other) => gain - worth(other, isRunBy(player, other, game)),
      worth(corporation, runs)
    );
};

/** What all the branches in `player`'s cities are worth to them, or only those of corporations run from elsewhere. */
export const branchesWorth = (
  player: Player,
  game: Game,
  onlyForeign: boolean = false
): number =>
  game.cities
    .getByPlayer(player)
    .flatMap((city) =>
      corporationsIn(city, game)
        .filter(
          (corporation) => !onlyForeign || !isRunBy(player, corporation, game)
        )
        .map((corporation) => branchWorth(city, corporation, game))
    )
    .reduce((total, worth) => total + worth, 0);

/** The corporations `player` runs. */
const runBy = (player: Player, game: Game): CorporationEntry[] =>
  game
    .extension(foundedCorporations)
    .map((founded) => corporationCalled(founded.name()))
    .filter((corporation) => isRunBy(player, corporation, game));

/** What `player` is paid a turn by the branches there are in others' cities. */
export const paidFromAbroad = (player: Player, game: Game): number =>
  runBy(player, game).reduce(
    (total, corporation) =>
      total +
      corporation.headquarterCommerces.gold *
        (
          game
            .extension(foundedCorporations)
            .called(corporation.key)
            ?.cities() ?? []
        ).filter(
          (city) =>
            city.player() !== player &&
            isLetIn(city.player(), corporation, game)
        ).length,
    0
  );

/** What the branches `player` has yet to open in their own cities, of corporations they run, would be worth to them. */
export const branchesToCome = (player: Player, game: Game): number => {
  const cities = game.cities.getByPlayer(player);

  return runBy(player, game).reduce(
    (total, corporation) =>
      cities
        .filter((city) => !corporationsIn(city, game).includes(corporation))
        .reduce(
          (sum, city) =>
            sum + Math.max(0, branchGain(player, city, corporation, game)),
          total
        ),
    0
  );
};

export default branchesWorth;
