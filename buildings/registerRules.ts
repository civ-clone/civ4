import { Game, defaultGame } from '@civ-clone/core-game';
import {
  capitalDestroyedRules,
  capitalLostRules,
} from '@civ-clone/base-city-improvement-rules/lib/capitalChanged';
import {
  cityHas,
  deriveBuildRules,
} from '@civ-clone/base-city-lifecycle/lib/deriveBuildRules';
import {
  dropBuiltWonderRules,
  wonderBuiltRules,
  wonderDestroyedRules,
} from '@civ-clone/base-wonder/lib/lifecycleRules';
import City from '@civ-clone/core-city/City';
import { Palace } from './Buildings';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../world/Yields';
import { buildRequirements } from './Requirements';
import build from './Rules/City/build';
import buildCost from './Rules/City/build-cost';
import captured from './Rules/City/captured';
import cityCreated from './Rules/City/created';
import { createdRules } from '@civ-clone/base-city-improvement-rules/lib/created';
import { destroyedWithCityRule } from '@civ-clone/base-city-improvement-rules/lib/city';
import moveCapital from './lib/capital';

const AREA = 'civ4-buildings';

export const register = (game: Game): void => {
  const capital = { Capital: Palace, idPrefix: AREA },
    registries = {
      cityImprovementRegistry: game.cityImprovements,
      engine: game.engine,
    };

  game.rules.register(...build(game), ...buildCost(game));
  game.requirements.add(
    deriveBuildRules(cityHas(game, () => false)),
    ...buildRequirements
  );
  game.rules.register(
    ...captured(game),
    ...capitalDestroyedRules(registries, capital),
    ...capitalLostRules(registries, capital),
    ...cityCreated(game),
    ...createdRules(registries, capital),
    destroyedWithCityRule(registries, `${AREA}:city/destroyed/buildings`),
    ...wonderBuiltRules(game.cityBuilds, game.wonders, game.engine),
    ...wonderDestroyedRules(game.wonders),
    ...dropBuiltWonderRules(
      AREA,
      Production,
      game.cityBuilds,
      game.wonders,
      game.cityImprovements
    )
  );

  // No longer anywhere: only with its city, as nobody can sell or wreck one.
  game.engine.on(
    'palace:changed',
    (player: Player, from: City | null, to: City | null): void => {
      if (to === null) {
        moveCapital(player, game);
      }
    }
  );
};

register(defaultGame);

export default register;
