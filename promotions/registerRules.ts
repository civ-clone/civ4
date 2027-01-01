import { Game, defaultGame } from '@civ-clone/core-game';
import { getRules as allowed } from './Rules/allowed';
import { getRules as created } from './Rules/created';
import { getRules as experience } from './Rules/experience';
import { promotionTable } from './promotionTable';
import taken from './Rules/taken';
import { getRules as trained } from './Rules/trained';
import { registerExperience } from '@civ-clone/base-unit-experience/experienceRules';
import { registerPromote } from '@civ-clone/base-unit-action-promote';

export const register = (game: Game): void => {
  // No city builds them, so a saved game could find them nowhere else. In the order they're offered in.
  game.classes.register(...promotionTable.map(({ promotion }) => promotion));
  game.availableUnitImprovements.register(
    ...promotionTable.map(({ promotion }) => promotion)
  );

  registerExperience(game, { prefix: 'civ4-promotions' });
  registerPromote(game, { prefix: 'civ4-promotions' });
  game.rules.register(
    ...allowed(game),
    ...created(game),
    ...experience(game),
    ...taken(),
    ...trained(game)
  );
};

register(defaultGame);

export default register;
