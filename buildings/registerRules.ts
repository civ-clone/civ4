import freeAdvances from './Rules/City/free-advances';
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
import Effect from '@civ-clone/core-rule/Effect';
import Lost from '@civ-clone/core-city/Rules/Lost';
import { Palace } from './Buildings';
import Player from '@civ-clone/core-player/Player';
import { Production } from '../world/Yields';
import { buildRequirements } from './Requirements';
import { buildingTable } from './buildingTable';
import build from './Rules/City/build';
import buildCost from './Rules/City/build-cost';
import captured from './Rules/City/captured';
import cityCreated from './Rules/City/created';
import { createdRules } from '@civ-clone/base-city-improvement-rules/lib/created';
import { destroyedWithCityRule } from '@civ-clone/base-city-improvement-rules/lib/city';
import turnStart from './Rules/Player/turn-start';
import unitDestroyed from './Rules/Unit/destroyed';
import moveCapital from './lib/capital';

const AREA = 'civ4-buildings';

export const register = (game: Game): void => {
  const capital = { Capital: Palace, idPrefix: AREA },
    registries = {
      cityImprovementRegistry: game.cityImprovements,
      engine: game.engine,
    };

  // What no city is asked to build can still stand in one, in a saved game.
  game.classes.register(...buildingTable.map(({ building }) => building));
  game.rules.register(...build(game), ...buildCost(game));
  game.requirements.add(
    deriveBuildRules(
      cityHas(game, () => false),
      { barbariansToo: true }
    ),
    ...buildRequirements
  );
  game.rules.register(
    ...captured(game),
    ...capitalDestroyedRules(registries, capital),
    ...capitalLostRules(registries, capital),
    // Once that's told. It's only ever lost with its city, as nobody can sell or wreck one.
    new Lost(
      `${AREA}:city/lost/move-capital`,
      new Effect((city: City, player: Player): void =>
        moveCapital(player, game)
      )
    ),
    ...cityCreated(game),
    ...freeAdvances(game),
    ...createdRules(registries, capital),
    destroyedWithCityRule(registries, `${AREA}:city/destroyed/buildings`),
    ...wonderBuiltRules(game.cityBuilds, game.wonders, game.engine),
    ...wonderDestroyedRules(game.wonders),
    ...turnStart(game),
    ...unitDestroyed(game),
    ...dropBuiltWonderRules(
      AREA,
      Production,
      game.cityBuilds,
      game.wonders,
      game.cityImprovements
    )
  );
};

register(defaultGame);

export default register;
