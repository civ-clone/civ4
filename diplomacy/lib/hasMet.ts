import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import { Game } from '@civ-clone/core-game';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';

/** Whether `player` and `other` know of each other. */
export const hasMet = (
  player: Player,
  other: Player,
  { interactions }: Pick<Game, 'interactions'>
): boolean =>
  interactions
    .getByPlayers(player, other)
    .some(
      (interaction): boolean =>
        interaction instanceof Contact || interaction instanceof Negotiation
    );

export default hasMet;
