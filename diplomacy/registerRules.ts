import { Game, defaultGame } from '@civ-clone/core-game';
import { AttitudeEntry } from '@civ-clone/base-attitude';
import WarPlan from './WarPlan';
import attitude from './Rules/attitude';
import { contactRules } from '@civ-clone/library-diplomacy/lib/contactRules';
import created from './Rules/Interaction/created';
import makesContact from './Rules/Unit/makesContact';
import mayNegotiate from './Rules/Player/mayNegotiate';
import negotiationInteraction from './Rules/Negotiation/interaction';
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
    ...openBorders(game),
    ...wars(game)
  );
};

register(defaultGame);

export default register;
