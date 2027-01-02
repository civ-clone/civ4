import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { citiesInSight } from '../../lib/known';
import { isSpy, lieLow } from '../../lib/spies';
import { sabotages } from '../../CitySabotage';
import { settle } from '../../../happiness/lib/settle';
import { gatherAll } from '../../lib/points';

/** Once a player's cities have made what they do. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-espionage:player/turn-start/gather',
    new Low(),
    new Effect((player: Player): void => gatherAll(player, game))
  ),
  new TurnStart(
    'civ4-espionage:player/turn-start/spies',
    new Low(),
    new Effect((player: Player): void =>
      [...game.units.getByPlayer(player)]
        .filter(isSpy)
        .forEach((spy) => lieLow(spy, game))
    )
  ),
  new TurnStart(
    'civ4-espionage:player/turn-start/sight',
    new Low(),
    new Effect((player: Player): void => {
      const seen = game.playerWorlds.getByPlayer(player);

      citiesInSight(player, game).forEach((city) =>
        seen.register(city.tile(), ...city.tile().getNeighbours())
      );
    })
  ),
  // Once they've suffered this turn's share of it.
  new TurnStart(
    'civ4-espionage:player/turn-start/recover',
    new Low(),
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) => {
        const registry = game.extension(sabotages),
          sabotage = registry.getByCity(city);

        if (sabotage === null) {
          return;
        }

        sabotage.pass();

        if (sabotage.isOver()) {
          registry.unregister(sabotage);
        }

        settle(city, game);
      })
    )
  ),
];

export default getRules;
