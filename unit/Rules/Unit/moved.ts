import {
  Attack,
  Disembark,
  Move,
  SneakAttack,
  SneakCaptureCity,
  SneakMove,
} from '../../Actions';
import {
  isLandUnitAtSea,
  restow,
} from '@civ-clone/base-unit-orders/sleepAboard';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Unit from '@civ-clone/core-unit/Unit';
import movedRules from '@civ-clone/base-unit-lifecycle/lib/movedRules';

/** Fewer moves than this are none: the least a step costs is a tenth of one, by rail. */
export const SPENT = 0.05;

/** What follows from a move, as in any of the games. */
export const getRules = (game: Game): Moved[] =>
  movedRules(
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
      // What others think of whoever breaks a peace is for diplomacy's own rules.
      noVendetta: [SneakAttack, SneakCaptureCity, SneakMove],
      spent: SPENT,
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
  );

export default getRules;
