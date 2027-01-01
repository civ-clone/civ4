import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import High from '@civ-clone/core-rule/Priorities/High';
import Unit from '@civ-clone/core-unit/Unit';
import { noteLevel } from '../../lib/ever';

/** Wonders that want a veteran want only that there has been one. */
export const getRules = (game: Game): Destroyed[] => [
  new Destroyed(
    'civ4-buildings:unit/destroyed/note-level',
    // Before what it had learnt is forgotten.
    new High(),
    new Effect((unit: Unit): void => noteLevel(unit, game))
  ),
];

export default getRules;
