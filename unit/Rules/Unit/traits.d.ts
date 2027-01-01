import { KnownUnit } from '../../unitTable';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
/** The prefix of every trait declaration's id: `civ4-unit:unit/trait/<Unit>/<Trait>`. */
export declare const TRAIT_RULE_PREFIX = 'civ4-unit:unit/trait';
type Traits = Parameters<typeof unitTraits>[2][];
/** What `known`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
export declare const traitsOf: ({ unit, entry }: KnownUnit) => Traits;
export declare const getRules: () => UnitTraits[];
export default getRules;
