import { TRADE, feelsAtLeast, worstEnemyOf } from './attitude';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { hasMet, turnsSinceMet } from './hasMet';
import { remember, remembered } from '@civ-clone/base-attitude';
import { temperOf } from './leaders';

/**
 * `to` has had something of `from` that's worth `worth` gold to them, for something back or as a gift (`isGift`), which
 *  they remember. So do the leaders who like `to` least of anybody.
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
        hasMet(leader, to, game) &&
        // Asked first, as who they like least takes asking about everybody.
        !feelsAtLeast(leader, to, 'Cautious', game) &&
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

/**
 * The most gold `leader` has for `other` in all its deals with them: more, the more people it has and the longer it has
 *  known them, as far as its own numbers let it, and less what they've had of it already. The original also keeps back what
 *  it's about to lose, if it's losing any.
 */
export const goldFor = (leader: Player, other: Player, game: Game): number => {
  const people = game.cities
    .getByPlayer(leader)
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);

  return Math.max(
    0,
    Math.floor(
      (people *
        (turnsSinceMet(leader, other, game) + 10) *
        (temperOf(leader).maxGoldTradePercent ?? 0)) /
        100
    ) - remembered(game, leader, other, TRADE.goldGiven)
  );
};

export default countTrade;
