import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import { emitAndDestroy } from '@civ-clone/base-unit-lifecycle/lib/defeated';

/** Only the beaten unit is lost, wherever it stood and whoever stood with it. */
export const getRules = ({
  engine,
  rules,
}: Pick<Game, 'engine' | 'rules'>): Defeated[] => [
  new Defeated(
    'civ4-unit:unit/defeated/emit-and-destroy',
    // High, so the beaten unit is destroyed, and counted as a loss to the winner, before any other area's rule runs.
    new High(),
    // The action is the attack, so a listener can tell the attacker from the defender: `action.unit()` attacked.
    new Effect(emitAndDestroy(engine, rules))
  ),
];

export default getRules;
