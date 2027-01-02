import Action from '@civ-clone/core-player/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { WeighRival } from '../../PlayerActions';
import { rivalsOf } from '../../lib/points';

export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-espionage:player/action/weigh',
    // After what has to be done.
    new Low(),
    new Effect((player: Player): PlayerAction[] =>
      rivalsOf(player, game).map((rival) => new WeighRival(player, rival))
    )
  ),
];

export default getRules;
