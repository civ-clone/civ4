import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Unit from '@civ-clone/core-unit/Unit';
/** Half of what ails `unit` is mended. */
export declare const halfMend: (unit: Unit) => void;
/** A unit promoted is half mended by it. */
export declare const getRules: () => PromotionTaken[];
export default getRules;
