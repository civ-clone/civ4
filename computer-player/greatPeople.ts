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
import SpokenFor from '../great-people/Rules/SpokenFor';
import Effect from '@civ-clone/core-rule/Effect';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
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
    hurrying = new HurryWithGreatEngineers(game),
    trading = new TradeWithGreatMerchants(game),
    isNeeded = (unit: Unit): boolean =>
      founding.wants(unit) || hurrying.wants(unit) || trading.wants(unit),
    asked = new WeakMap<Unit, [when: string, isNeeded: boolean]>(),
    // Everybody waiting for a golden age asks it of everybody else, and it takes looking over every city: so once a turn for
    //  each, or as their player learns something. What one of them is to do is always asked afresh, as somebody else may
    //  have done it meanwhile.
    isSpokenFor = (unit: Unit): boolean => {
      const player = unit.player(),
        when = [
          game.turn.value(),
          player.id(),
          game.playerResearch.getByPlayer(player).complete().length,
        ].join(),
        [last, answer] = asked.get(unit) ?? [null, false];

      if (last === when) {
        return answer;
      }

      const now = isNeeded(unit);

      asked.set(unit, [when, now]);

      return now;
    },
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

  // Nor does anybody else's golden age take them.
  game.rules.register(
    new SpokenFor(
      'civ4-computer-player:unit/spoken-for',
      new Effect(
        (unit: Unit): boolean =>
          !isHuman(unit.player(), game.clients) && isSpokenFor(unit)
      )
    )
  );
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
