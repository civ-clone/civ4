// What a computer player does with its great people, by the strategies any game with them can have: an Engineer hurries a
//  Wonder and a Merchant goes on a trade mission, where there's one to, once there's no shrine or corporation for them to
//  found, several start a golden age, and whoever's left with nothing to do joins the city that makes most of them.
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatProphet,
  GreatScientist,
  GreatSpy,
} from '../unit/Units';
import Founders from './Strategies/Founders';
import { Game } from '@civ-clone/core-game';
import HurryWithGreatEngineers from '@civ-clone/base-strategy-great-person/Strategies/HurryWithGreatEngineers';
import SettleGreatPeople from '@civ-clone/base-strategy-great-person/Strategies/SettleGreatPeople';
import StartGoldenAgesWithGreatPeople from '@civ-clone/base-strategy-great-person/Strategies/StartGoldenAgesWithGreatPeople';
import TradeWithGreatMerchants from '@civ-clone/base-strategy-great-person/Strategies/TradeWithGreatMerchants';
import Unit from '@civ-clone/core-unit/Unit';

/** How many turns one waits for something better before settling: every turn in a city counts. */
export const PATIENCE = 5;

export const register = (game: Game): void => {
  const founding = new Founders(game),
    // Neither has anything for somebody who could do better by founding something.
    hurrying = new (class extends HurryWithGreatEngineers {
      targetFor(unit: Unit) {
        return founding.wants(unit) ? null : super.targetFor(unit);
      }
    })(game),
    trading = new (class extends TradeWithGreatMerchants {
      targetFor(unit: Unit) {
        return founding.wants(unit) ? null : super.targetFor(unit);
      }
    })(game),
    isNeeded = (unit: Unit): boolean =>
      founding.wants(unit) || hurrying.wants(unit) || trading.wants(unit),
    settling = new SettleGreatPeople(game, {
      kinds: [
        GreatArtist,
        GreatEngineer,
        GreatGeneral,
        GreatMerchant,
        GreatProphet,
        GreatScientist,
        GreatSpy,
      ],
      leave: isNeeded,
      patience: PATIENCE,
      use: 'join',
    });

  game.strategies.register(
    founding,
    hurrying,
    trading,
    settling,
    new StartGoldenAgesWithGreatPeople(game, {
      leave: (unit) => isNeeded(unit) || settling.wants(unit),
    })
  );
};

export default register;
