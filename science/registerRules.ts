import { costOf } from './lib/costOf';
import { registerFreeAdvances } from '@civ-clone/base-science-free-advance/freeAdvanceRules';
import { Game, defaultGame } from '@civ-clone/core-game';
import action from './Rules/Player/action';
import added from './Rules/Player/added';
import barbarians from './Rules/Player/barbarians';
import complete from './Rules/Research/complete';
import cost from './Rules/Research/cost';
import { deriveRequirementsRules } from '@civ-clone/base-science-research/lib/requirements';
import requiresAdvances from './Requirements';
import { AdvanceProgress } from './AdvanceProgress';
import progress from './Rules/Research/progress';
import started from './Rules/Research/started';
import turnStart from './Rules/Player/turn-start';

export const register = (game: Game): void => {
  // Which advances a player can research, from the entries in `Requirements`.
  game.requirements.add(deriveRequirementsRules, ...requiresAdvances);

  game.classes.register(AdvanceProgress);
  registerFreeAdvances(game, 'civ4-science', costOf);
  game.rules.register(
    ...action(game.playerResearch),
    ...added(game.advances, game.playerResearch, game.rules),
    ...barbarians(game),
    ...complete(game.engine),
    ...cost(game),
    ...progress(game),
    ...started(game.engine),
    ...turnStart(game.playerResearch, game.rules)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
