import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';

/** Everything that's agreed between the two just now. */
export const agreementsBetween = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension'>
): Agreement[] =>
  game
    .extension(agreements)
    .getByPlayer(player)
    .filter((agreement) => agreement.players().includes(other));

export default agreementsBetween;
