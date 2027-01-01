import Added from '@civ-clone/core-player/Rules/Added';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Research } from '../../TradeRates';
import addPlayerTradeRates from '@civ-clone/base-trade-rate/lib/playerTradeRates';

export const getRules = ({
  availableTradeRates,
  playerTradeRates,
  rules,
}: Pick<
  Game,
  'availableTradeRates' | 'playerTradeRates' | 'rules'
>): Added[] => [
  new Added(
    'civ4-trade-rate:player/added/rates',
    new Effect((player: Player): void =>
      addPlayerTradeRates(
        player,
        [new Research(100)],
        availableTradeRates,
        playerTradeRates,
        rules
      )
    )
  ),
];

export default getRules;
