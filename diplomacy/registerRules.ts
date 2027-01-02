import { Game, defaultGame } from '@civ-clone/core-game';
import { AttitudeEntry } from '@civ-clone/base-attitude';
import WarPlan from './WarPlan';
import attitude from './Rules/attitude';
import { contactRules } from '@civ-clone/library-diplomacy/lib/contactRules';
import created from './Rules/Interaction/created';
import makesContact from './Rules/Unit/makesContact';
import mayNegotiate from './Rules/Player/mayNegotiate';
import negotiationInteraction from './Rules/Negotiation/interaction';
import Effect from '@civ-clone/core-rule/Effect';
import PeaceTerm from '@civ-clone/base-deal-term-peace/PeaceTerm';
import TermInRules from '@civ-clone/core-deal/Rules/TermInRules';
import { kindIs } from '@civ-clone/core-deal/criteria';
import { register as registerPeace } from '@civ-clone/base-deal-term-peace/registerRules';
import treatyTermRules from '@civ-clone/base-diplomacy/lib/rules/terms';
import offerRules from '@civ-clone/base-diplomacy/lib/rules/offers';
import { dependenciesOf } from './lib/dependencies';
import openBorders from './Rules/Player/openBorders';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';
import { register as registerEndsAtWar } from '@civ-clone/base-agreement-ends-at-war/registerRules';
import { register as registerPassage } from '@civ-clone/base-deal-term-right-of-passage/registerRules';
import wars from './Rules/Player/wars';

export const register = (game: Game): void => {
  // Their own packages register them in the default game as they're imported.
  (
    [
      ['core-agreement:deal/runs/make-agreement', registerAgreements],
      ['base-agreement-ends-at-war:agreement/ends/at-war', registerEndsAtWar],
      ['base-deal-term-right-of-passage:valid', registerPassage],
      ['base-deal-term-peace:order', registerPeace],
    ] as [string, (game: Game) => void][]
  ).forEach(([id, registerThem]): void => {
    if (game.rules.getById(id) === null) {
      registerThem(game);
    }
  });

  game.classes.register(AttitudeEntry, WarPlan);

  game.rules.register(
    ...attitude(game),
    ...contactRules('civ4-diplomacy', {
      cityRegistry: game.cities,
      interactionRegistry: game.interactions,
      playerRegistry: game.players,
      ruleRegistry: game.rules,
      turn: game.turn,
      unitRegistry: game.units,
    }),
    ...created(game),
    ...makesContact(game),
    ...mayNegotiate(),
    ...negotiationInteraction(game),
    // What people may offer each other: peace, as no computer player speaks for them.
    ...offerRules('civ4-diplomacy', dependenciesOf(game), {
      senateAccepts: (): boolean => false,
    }),
    ...treatyTermRules('civ4-diplomacy', dependenciesOf(game)),
    new TermInRules(
      'civ4-diplomacy:term/in-rules/peace',
      kindIs(PeaceTerm),
      new Effect((): boolean => true)
    ),
    ...openBorders(game),
    ...wars(game)
  );
};

register(defaultGame);

export default register;
