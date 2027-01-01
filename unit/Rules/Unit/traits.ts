import { Air, Land } from '../../Types';
import { KnownUnit, unitTable } from '../../unitTable';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import Carries from '@civ-clone/base-unit-trait-carries/Carries';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Detonates from '@civ-clone/base-unit-trait-detonates/Detonates';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import Interceptor from '@civ-clone/base-unit-trait-interceptor/Interceptor';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Unit from '@civ-clone/core-unit/Unit';

/** The prefix of every trait declaration's id: `civ4-unit:unit/trait/<Unit>/<Trait>`. */
export const TRAIT_RULE_PREFIX = 'civ4-unit:unit/trait';

type Traits = Parameters<typeof unitTraits>[2][];

const isLand = (unit: typeof Unit): boolean => unit.prototype instanceof Land;

/** What `known`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
export const traitsOf = ({ unit, entry }: KnownUnit): Traits => [
  // Nothing stops a unit walking past an enemy here.
  IgnoresZoneOfControl,
  ...(isLand(unit) && entry.combat && !entry.noDefensiveBonus
    ? [Fortifies]
    : []),
  // One that only defends (a Machine Gun) never attacks or captures either.
  ...((entry.combat ?? entry.airCombat ?? 0) === 0 || entry.onlyDefensive
    ? [NonCombatant]
    : []),
  ...(entry.found ? [FoundsCities] : []),
  ...(entry.workRate ? [Terraforms] : []),
  ...(entry.nukeRange === undefined ? [] : [Detonates]),
  // A spy is hidden too, but from everybody but another spy, which is for its own rules.
  ...(entry.invisibleAs === undefined ? [] : [Submerged]),
  ...(entry.seesInvisibleAs === undefined ? [] : [DetectsSubmerged]),
  ...(entry.interceptionProbability !== undefined && entry.domain === 'Air'
    ? [Interceptor]
    : []),
  ...(entry.cargo === undefined
    ? []
    : [new Carries(entry.domainCargo === 'Air' ? Air : Land)]),
];

export const getRules = (): UnitTraits[] =>
  unitTable.flatMap((known): UnitTraits[] =>
    unitTraits(TRAIT_RULE_PREFIX, known.unit, ...traitsOf(known))
  );

export default getRules;
