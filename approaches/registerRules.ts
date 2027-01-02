import VassalTerm from './terms/VassalTerm';
import { Game, defaultGame } from '@civ-clone/core-game';
import { approach, takeAnswers } from './lib/approach';
import AdoptCivicTerm from './terms/AdoptCivicTerm';
import Approach from './Approach';
import ConvertTerm from './terms/ConvertTerm';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import JoinWarTerm from './terms/JoinWarTerm';
import { Low } from '@civ-clone/core-rule/Priorities';
import MayOffer from '@civ-clone/base-diplomacy/Rules/MayOffer';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import StopTradingTerm from './terms/StopTradingTerm';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import errands from './Rules/errands';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isComputer } from '../diplomacy/lib/isComputer';
import { register as registerAdvance } from '@civ-clone/base-deal-term-advance/registerRules';
import { register as registerGold } from '@civ-clone/base-deal-term-gold/registerRules';
import terms from './Rules/terms';

/** Computer players' leaders come to people of their own accord: to ask, to demand, and to give. */
export const register = (game: Game): void => {
  // Their own packages register them in the default game as they're imported.
  (
    [
      ['base-deal-term-advance:valid', registerAdvance],
      ['base-deal-term-gold:valid', registerGold],
    ] as [string, (game: Game) => void][]
  ).forEach(([id, registerTerm]): void => {
    if (game.rules.getById(id) === null) {
      registerTerm(game);
    }
  });

  game.classes.register(
    AdoptCivicTerm,
    Approach,
    ConvertTerm,
    JoinWarTerm,
    StopTradingTerm,
    VassalTerm
  );

  game.rules.register(
    ...errands(game),
    ...terms(game),
    // Nobody answers for a computer player what it's offered outside of talks.
    new MayOffer(
      'civ4-approaches:may-offer/to-people',
      new Effect((player: Player, other: Player): boolean =>
        isHuman(other, game.clients)
      )
    ),
    // Once it knows how it feels, and who it's at war with.
    new TurnStart(
      'civ4-approaches:player/turn-start/approach',
      new Priority(new Low().value() + 2),
      new Criterion((player: Player): boolean => isComputer(player, game)),
      new Effect((player: Player): void => {
        takeAnswers(player, game);

        civilizations(game.players.entries(), game.rules)
          .filter((other) => isHuman(other, game.clients))
          .forEach((person) => approach(player, person, game));
      })
    )
  );
};

register(defaultGame);

export default register;
