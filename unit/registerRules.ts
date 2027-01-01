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
import mayEnterLand from '@civ-clone/base-diplomacy/lib/mayEnterLand';
import moved from './Rules/Unit/moved';
import movementCost from './Rules/Unit/movementCost';
import { partnerOn } from './lib/territory';
import { pillageTarget } from '@civ-clone/base-unit-action-pillage/lib/pillageTarget';
import { improvementTable } from '../improvements/improvementTable';
import { restow } from '@civ-clone/base-unit-orders/sleepAboard';
import sharedWork from './Rules/Unit/sharedWork';
import stillness from './Rules/Unit/stillness';
import strength from './Rules/Unit/strength';
import traits from './Rules/Unit/traits';
import unitYield from './Rules/Unit/yield';
import winsOverBarbarians from './Rules/Unit/winsOverBarbarians';

export const register = (game: Game): void => {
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
      partnerOf: (unit: Unit, tile: Tile) => {
        const partner = partnerOn(unit, tile, game);

        return partner !== null &&
          mayEnterLand({ ruleRegistry: game.rules }, unit, tile, partner)
          ? null
          : partner;
      },
      // The last of its moves takes a unit anywhere, whatever it costs.
      shortStep: {
        succeeds: (unit: Unit, remaining: number): boolean => remaining > 0,
        expectedCost: (movement: number, cost: number): number =>
          Math.min(cost, movement),
        chance: (): number => 1,
      },
    }
  );

  game.rules.register(
    // First, so that no rule below can be asked about a unit before its traits are declared.
    ...traits(),
    ...action(game),
    ...lifecycle.activate,
    ...canEnter(game),
    ...canStow(),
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
    ...lifecycle.unsupported,
    ...lifecycle.validateMove,
    ...winsOverBarbarians(game)
  );
};

register(defaultGame);

export default register;
