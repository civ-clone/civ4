import {
  branchesOf,
  corporationsIn,
  isRunBy,
  madeIn,
  suppliesIn,
} from '../../corporations/lib/corporations';
import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { branchCost } from '../../corporations/lib/upkeep';

/** What each thing a branch makes is worth beside a gold, where it isn't as much. */
const WORTH: { [kind: string]: number } = {
  culture: 0.3,
  food: 1.5,
  production: 1.5,
};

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
      branchCost(city, corporation, game) / 100;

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

/** What `player` is paid a turn by the branches there are in others' cities. */
export const paidFromAbroad = (player: Player, game: Game): number =>
  [
    ...new Set(
      game.cities
        .getByPlayer(player)
        .flatMap((city) => corporationsIn(city, game))
    ),
  ]
    .filter((corporation) => isRunBy(player, corporation, game))
    .reduce(
      (total, corporation) =>
        total +
        corporation.headquarterCommerces.gold *
          Math.max(
            0,
            branchesOf(corporation, game) -
              game.cities
                .getByPlayer(player)
                .filter((city) =>
                  corporationsIn(city, game).includes(corporation)
                ).length
          ),
      0
    );

export default branchesWorth;
