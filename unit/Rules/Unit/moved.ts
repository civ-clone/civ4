import { Attack, Disembark, Move, SneakAttack } from '../../Actions';
import {
  isLandUnitAtSea,
  restow,
} from '@civ-clone/base-unit-orders/sleepAboard';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { LEAST, SPENT } from '../../lib/moves';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { breakPeace } from '../../../diplomacy/lib/wars';
import movedRules from '@civ-clone/base-unit-lifecycle/lib/movedRules';

/** What follows from a move, as in any of the games. */
export const getRules = (game: Game): Moved[] => [
  new Moved(
    'civ4-unit:unit/moved/enough-for-a-step',
    new High(),
    new Criterion((unit: Unit): boolean => {
      const left = unit.moves().value();

      return left >= SPENT && left < LEAST;
    }),
    new Effect((unit: Unit): void => unit.moves().set(LEAST))
  ),
  ...movedRules(
    'civ4-unit',
    {
      cityRegistry: game.cities,
      engine: game.engine,
      interactionRegistry: game.interactions,
      randomNumberGenerator: game.rng,
      ruleRegistry: game.rules,
      transportRegistry: game.transports,
      unitRegistry: game.units,
    },
    {
      Move,
      Disembark,
      attacks: [Attack, SneakAttack],
      breakPeace: (unit: Unit, action: UnitAction): void =>
        breakPeace(
          unit.player(),
          (action as unknown as { enemy(): Player }).enemy(),
          game
        ),
      spent: SPENT,
      // Nobody boards but by order: whoever is aboard isn't there to guard the city.
      collectsSleeping: false,
      // One woken aboard sleeps again as the ship sails on, so it isn't asked for orders until it's picked out again.
      carried: (cargo: Unit): void => {
        if (
          isLandUnitAtSea(cargo) &&
          game.transports.hasUnit(cargo) &&
          !(cargo.busy() instanceof Stowed)
        ) {
          restow(cargo);
        }
      },
    }
  ),
];

export default getRules;
