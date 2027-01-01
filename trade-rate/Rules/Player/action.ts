import Action from '@civ-clone/core-player/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { adjustTradeRates } from '@civ-clone/base-trade-rate/lib/adjustTradeRates';

export const getRules = ({
  playerTradeRates,
}: Pick<Game, 'playerTradeRates'>): Action[] => [
  new Action(
    'civ4-trade-rate:player/action/adjust-trade-rates',
    new Effect(adjustTradeRates(playerTradeRates))
  ),
];

export default getRules;
