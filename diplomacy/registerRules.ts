import { Game, defaultGame } from '@civ-clone/core-game';
import { contactRules } from '@civ-clone/library-diplomacy/lib/contactRules';
import created from './Rules/Interaction/created';
import makesContact from './Rules/Unit/makesContact';

export const register = (game: Game): void =>
  game.rules.register(
    ...contactRules('civ4-diplomacy', {
      cityRegistry: game.cities,
      interactionRegistry: game.interactions,
      playerRegistry: game.players,
      ruleRegistry: game.rules,
      turn: game.turn,
      unitRegistry: game.units,
    }),
    ...created(game),
    ...makesContact(game)
  );

register(defaultGame);

export default register;
