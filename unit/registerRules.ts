import MovedThisTurn from '@civ-clone/base-unit-healing/lib/MovedThisTurn';
import { getRules as build } from './Rules/City/build';
import { getRules as buildCost } from './Rules/City/build-cost';
import {
  cityHas,
  deriveBuildRules,
} from '@civ-clone/base-city-lifecycle/lib/deriveBuildRules';
import { getRules as upgrade } from './Rules/Unit/upgrade';
import { resourceTable } from '../resources/resourceTable';
import { registerUpgradedEmit } from '@civ-clone/base-unit-upgrade/lib/upgradedRules';
import { replacedBy, trainingRequirements } from './Requirements';
import { resourcesOf } from '../network/lib/resources';
import { ActiveUnit, InactiveUnit } from './PlayerActions';
import { Game, defaultGame } from '@civ-clone/core-game';
import action, { pillageable } from './Rules/Unit/action';
import { Fortified } from '@civ-clone/library-unit/UnitImprovements';
import Effect from '@civ-clone/core-rule/Effect';
import Stowed from '@civ-clone/core-unit-transport/Rules/Stowed';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import aftermath from './Rules/Unit/aftermath';
import canEnter from './Rules/Unit/canEnter';
import canStow from './Rules/Unit/canStow';
import combat from './Rules/Unit/combat';
import defeated from './Rules/Unit/defeated';
import healing from './Rules/Unit/healing';
import { knowWork } from '@civ-clone/base-unit-orders/ownWork';
import lifecycleRules from '@civ-clone/base-unit-lifecycle/lib/lifecycleRules';
import mayBePillaged from '@civ-clone/base-unit-action-pillage/lib/mayBePillaged';
import moved from './Rules/Unit/moved';
import movementCost from './Rules/Unit/movementCost';
import { landPartnerOn } from './lib/territory';
import { pillageTarget } from '@civ-clone/base-unit-action-pillage/lib/pillageTarget';
import { improvementTable } from '../improvements/improvementTable';
import { restow } from '@civ-clone/base-unit-orders/sleepAboard';
import seen from './Rules/Unit/seen';
import jobs from './Rules/Player/jobs';
import underWay from './Rules/Player/under-way';
import unitJobs from './Rules/Unit/jobs';
import sharedWork from './Rules/Unit/sharedWork';
import stillness from './Rules/Unit/stillness';
import strength from './Rules/Unit/strength';
import traits from './Rules/Unit/traits';
import unitYield from './Rules/Unit/yield';
import winsOverBarbarians from './Rules/Unit/winsOverBarbarians';
import { unitTable } from './unitTable';

export const register = (game: Game): void => {
  // So that a saved game knows those no city trains, as beasts and the great, and the mark of one that's moved.
  game.classes.register(
    ...unitTable.map(({ unit }) => unit),
    // What a unit may have on it as the game's saved.
    Fortified,
    MovedThisTurn
  );

  knowWork(game);

  const lifecycle = lifecycleRules(
    'civ4-unit',
    {
      cityRegistry: game.cities,
      engine: game.engine,
      randomNumberGenerator: game.rng,
      ruleRegistry: game.rules,
      transportRegistry: game.transports,
      turn: game.turn,
      unitImprovementRegistry: game.unitImprovements,
      unitLossRegistry: game.unitLosses,
      unitRegistry: game.units,
    },
    {
      ActiveUnit,
      InactiveUnit,
      removedOnActivate: [Fortified],
      // What each ship carries is the table's to say (`canStow`).
      stowable: [],
      // A ship takes everybody aboard with it, in port too.
      losesCargo: () => true,
      partnerOf: (unit: Unit, tile: Tile) => landPartnerOn(unit, tile, game),
      // The last of its moves takes a unit anywhere, whatever it costs.
      shortStep: {
        succeeds: (unit: Unit, remaining: number): boolean => remaining > 0,
        expectedCost: (movement: number, cost: number): number =>
          Math.min(cost, movement),
        chance: (): number => 1,
      },
    }
  );

  game.requirements.add(
    deriveBuildRules(
      cityHas(game, (city, Resource) =>
        resourcesOf(city, game).has(
          resourceTable.find(({ resource }) => resource === Resource)?.entry
            .key ?? ''
        )
      ),
      { barbariansToo: true }
    ),
    ...trainingRequirements,
    ...replacedBy
  );

  game.rules.register(
    // First, so that no rule below can be asked about a unit before its traits are declared.
    ...traits(),
    ...action(game),
    ...lifecycle.activate,
    ...canEnter(game),
    ...canStow(),
    ...build(game),
    ...buildCost(game),
    ...combat(game),
    ...lifecycle.created,
    ...defeated(game),
    ...lifecycle.destroyed,
    ...lifecycle.expectedMovementCost,
    ...lifecycle.shortStepChance,
    ...lifecycle.halted,
    ...lifecycle.impassable,
    ...lifecycle.lostAtSea,
    ...healing(game),
    ...seen(game),
    ...jobs(game),
    ...underWay(game),
    ...unitJobs(game),
    ...moved(game),
    ...movementCost(game),
    ...sharedWork(game),
    ...aftermath(game),
    ...lifecycle.playerAction,
    pillageTarget(
      'civ4-unit',
      mayBePillaged(game.rules, pillageable),
      // What's been made of the tile goes before its road.
      improvementTable.map(({ improvement }) => improvement)
    ),
    ...stillness(game),
    // Boarding leaves a unit the rest of its moves, to land with if the ship gets there.
    new Stowed('civ4-unit:unit/stowed/sleep', new Effect(restow)),
    ...strength(game),
    ...lifecycle.transferred,
    ...unitYield(game),
    ...upgrade(game),
    ...lifecycle.unsupported,
    ...lifecycle.validateMove,
    ...winsOverBarbarians(game)
  );
  // Without which no client hears of an upgrade.
  registerUpgradedEmit(game.rules, game.engine);
};

register(defaultGame);

export default register;
