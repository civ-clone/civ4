import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { breakOff } from '@civ-clone/core-agreement/agreeing';
import { remember } from '@civ-clone/base-attitude';

/** What `player` and `other` have running between them. */
export const sharedBy = (
  player: Player,
  other: Player,
  game: Pick<Game, 'extension'>
): Agreement[] => game.extension(agreements).getByPlayers(player, other);

/** `player` has nothing more to do with `other`, who'll remember it. */
export const stopTrading = (
  player: Player,
  other: Player,
  game: Game
): void => {
  sharedBy(player, other, game).forEach((agreement) =>
    breakOff(game, agreement, player)
  );
  remember(game, other, player, 'StoppedTrading', 1);
};

export default stopTrading;
