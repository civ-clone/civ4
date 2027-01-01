import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { settle } from '../../lib/settle';

/** Before a player's cities make anything, whoever has become angry since the last turn stops, and whoever no longer is begins. */
export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-happiness:player/turn-start/settle',
    new High(),
    new Effect((player: Player): void =>
      game.cities.getByPlayer(player).forEach((city) => settle(city, game))
    )
  ),
];

export default getRules;
