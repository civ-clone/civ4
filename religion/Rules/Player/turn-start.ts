import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { foundForgotten } from '../../lib/found';
import { mayComeTo } from '../../lib/spread';
import { playerReligions } from '../../PlayerReligion';

export const getRules = (game: Game): TurnStart[] => [
  new TurnStart(
    'civ4-religion:player/turn-start/settle',
    new Priority(0),
    new Effect((player: Player): void => {
      game.extension(playerReligions).getByPlayer(player)?.settle();
      foundForgotten(game);
    })
  ),

  // Once its cities have made what they do.
  new TurnStart(
    'civ4-religion:player/turn-start/spread',
    new Low(),
    new Effect((player: Player): void =>
      [...game.cities.getByPlayer(player)]
        .filter((city) => !city.destroyed())
        .forEach((city) => mayComeTo(city, game))
    )
  ),
];

export default getRules;
