import Criterion from '@civ-clone/core-rule/Criterion';
import { Game } from '@civ-clone/core-game';
import Seen from '@civ-clone/base-unit-seen/Rules/Seen';
import Unit from '@civ-clone/core-unit/Unit';
import { hiddenRules } from '@civ-clone/base-unit-seen/lib/hidden';
import { unitEntry } from '../../unitTable';

/**
 * Who sees whose units. Nobody sees a spy, or who is aboard a ship. Submarines and stealth ships are each seen only by what
 *  looks for their kind, in port too, and by nobody's having been there first.
 */
export const getRules = (game: Game): Seen[] => [
  // With no effect, they're seen by nobody else at all.
  new Seen(
    'civ4-unit:unit/seen/secret',
    new Criterion((unit: Unit): boolean => unitEntry(unit)?.invisible === true)
  ),
  new Seen(
    'civ4-unit:unit/seen/aboard',
    new Criterion((unit: Unit): boolean => game.transports.hasUnit(unit))
  ),
  ...hiddenRules('civ4-unit:unit/seen/kind', game, {
    hiddenBy: (unit) =>
      unitEntry(unit)?.invisibleAs === undefined ? null : unit,
    finds: (by, hider) =>
      unitEntry(by)?.seesInvisibleAs === unitEntry(hider)?.invisibleAs,
  }),
];

export default getRules;
