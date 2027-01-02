import { TRADE, worstEnemyOf } from './attitude';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { remember } from '@civ-clone/base-attitude';

/**
 * `to` has had something of `from` that's worth `worth` to them, for something back or as a gift (`isGift`), which they
 *  remember. So do the leaders who like `to` least of anybody.
 */
export const countTrade = (
  from: Player,
  to: Player,
  worth: number,
  isGift: boolean,
  game: Game
): void => {
  const value = Math.floor(worth);

  if (value <= 0) {
    return;
  }

  remember(game, to, from, isGift ? TRADE.given : TRADE.traded, value);

  civilizations(game.players.entries(), game.rules)
    .filter(
      (leader) =>
        leader !== from &&
        leader !== to &&
        !isHuman(leader, game.clients) &&
        worstEnemyOf(leader, game) === to
    )
    .forEach((leader) =>
      remember(
        game,
        leader,
        from,
        isGift ? TRADE.givenToEnemy : TRADE.tradedToEnemy,
        value
      )
    );
};

export default countTrade;
