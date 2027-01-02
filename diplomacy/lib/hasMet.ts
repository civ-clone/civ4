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

/** How many turns ago they first did, or 0. */
export const turnsSinceMet = (
  player: Player,
  other: Player,
  { interactions, turn }: Pick<Game, 'interactions' | 'turn'>
): number =>
  Math.max(
    0,
    ...interactions
      .getByPlayers(player, other)
      .filter((interaction) => interaction instanceof Contact)
      .map((interaction) => turn.value() - interaction.when())
  );

export default hasMet;
