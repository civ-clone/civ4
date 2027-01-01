import Action from '@civ-clone/core-player/Rules/Action';
import { AdoptReligion } from '../../PlayerActions';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import { religionsToAdopt } from '../../lib/convert';

export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-religion:player/action/adopt',
    // After what has to be done.
    new Low(),
    new Effect((player: Player): PlayerAction[] =>
      religionsToAdopt(player, game).map(
        (religion) => new AdoptReligion(player, religion)
      )
    )
  ),
];

export default getRules;
