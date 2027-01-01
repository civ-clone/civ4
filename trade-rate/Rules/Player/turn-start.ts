import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';

/** Nothing more goes on what nobody may spend on now, as on spies once there's nobody left to spy on. */
export const getRules = ({
  playerTradeRates,
}: Pick<Game, 'playerTradeRates'>): TurnStart[] => [
  new TurnStart(
    'civ4-trade-rate:player/turn-start/close',
    new Priority(0), // X High, before the cities make anything
    new Effect(
      (player: Player): void =>
        void playerTradeRates.getByPlayer(player).enforceMaxRates()
    )
  ),
];

export default getRules;
