import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Trade } from '../../world/Yields';
import { costsOf } from '../../treasury/lib/costs';
import { maintenanceOf } from '../../treasury/lib/maintenance';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** What `player`'s cities make of commerce in a turn, before it's shared out. */
export const commerceOf = (player: Player, { cities }: Game): number =>
  cities
    .getByPlayer(player)
    .reduce((total, city) => total + reduceYield(city.yields(), Trade), 0);

/** All `player` pays in a turn. */
export const costOf = (player: Player, game: Game): number =>
  costsOf(player, game).reduce((total, { value }) => total - value, 0);

/** What share of their commerce `player` has over once they've paid for everything: 0 for none, or less than enough. */
export const spareShare = (player: Player, game: Game): number => {
  const commerce = commerceOf(player, game);

  return commerce <= 0 ? 0 : Math.max(0, 1 - costOf(player, game) / commerce);
};
