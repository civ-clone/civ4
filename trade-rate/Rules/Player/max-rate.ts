import { Culture, Espionage } from '../../TradeRates';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import MaxRate from '@civ-clone/core-trade-rate/Rules/MaxRate';
import Player from '@civ-clone/core-player/Player';
import TradeRate from '@civ-clone/core-trade-rate/TradeRate';
import { advanceTable } from '../../../science/advanceTable';
import { hasMet } from '../../../diplomacy/lib/hasMet';

const opensCulture = advanceTable.filter(
  ({ entry }) => entry.commerceFlexible?.culture
);

/** Commerce goes to culture only with what opens that, and to espionage only once there's somebody to spy on. */
export const getRules = (
  game: Pick<Game, 'interactions' | 'playerResearch' | 'players'>
): MaxRate[] => [
  new MaxRate(
    'civ4-trade-rate:player/max-rate/culture',
    new Criterion(
      (player: Player, rate: TradeRate): boolean => rate instanceof Culture
    ),
    new Effect((player: Player): number =>
      opensCulture.some(({ advance }) =>
        game.playerResearch.getByPlayer(player).completed(advance)
      )
        ? 1
        : 0
    )
  ),
  new MaxRate(
    'civ4-trade-rate:player/max-rate/espionage',
    new Criterion(
      (player: Player, rate: TradeRate): boolean => rate instanceof Espionage
    ),
    new Effect((player: Player): number =>
      game.players.some(
        (other) => other !== player && hasMet(player, other, game)
      )
        ? 1
        : 0
    )
  ),
];

export default getRules;
