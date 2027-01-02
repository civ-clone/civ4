import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
import { civicTotal } from '../../civics/lib/civics';
import { corporationsIn, isActiveIn, suppliesIn } from './corporations';
import { inflationFor } from '../../treasury/lib/costs';
import { levelOf } from '../../difficulty/level';
import { worldSizeOf } from '../../world/lib/worldSize';

/** `amount` by each of `percents` in turn, rounded down each time. */
const times = (amount: number, ...percents: number[]): number =>
  percents.reduce(
    (total, percent) => Math.floor((total * percent) / 100),
    amount
  );

/** What a branch of `corporation` in `city` would cost its player a turn, in hundredths of a gold. */
export const branchCost = (
  city: City,
  corporation: CorporationEntry,
  game: Game
): number => {
  const player = city.player(),
    size = game.cityGrowth.getByCity(city).size(),
    // What whoever runs it is paid, and something for each resource it has to work with.
    base =
      100 *
        Object.values(corporation.headquarterCommerces).reduce(
          (total, amount) => total + amount,
          0
        ) +
      times(
        corporation.maintenance * suppliesIn(city, corporation, game),
        worldSizeOf(game.landMasses).corporationMaintenancePercent
      ),
    cost = times(
      Math.floor((base * (size + 17)) / 18),
      levelOf(player, game.difficulty, game.clients)
        .corporationMaintenancePercent,
      Math.max(
        0,
        100 +
          civicTotal(
            player,
            ({ corporationMaintenanceModifier }) =>
              corporationMaintenanceModifier,
            game
          )
      )
    );

  // It's out of inflation's reach: that's put on again with all else that a player pays.
  return Math.floor((cost * 100) / (100 + inflationFor(player, game)));
};

/** What all the branches in `city` that do anything cost its player a turn, in hundredths of a gold. */
export const branchesCost = (city: City, game: Game): number =>
  corporationsIn(city, game)
    .filter((corporation) => isActiveIn(city, corporation, game))
    .reduce(
      (total, corporation) => total + branchCost(city, corporation, game),
      0
    );

export default branchesCost;
