import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { unitEntry } from '../unitTable';

/** Whether it's a beast of the wild, which are the barbarians' but fight and teach otherwise. */
export const isAnimal = (unit: Unit): boolean =>
  unitEntry(unit)?.animal === true;

export const isBarbarianUnit = (unit: Unit): boolean =>
  isBarbarian(unit.player());
