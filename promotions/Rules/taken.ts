import Effect from '@civ-clone/core-rule/Effect';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Unit from '@civ-clone/core-unit/Unit';

/** Half of what ails `unit` is mended. */
export const halfMend = (unit: Unit): void => {
  if (unit.damage() > 0) {
    unit.setDamage(unit.damage() - Math.floor(unit.damage() / 2));
  }
};

/** A unit promoted is half mended by it. */
export const getRules = (): PromotionTaken[] => [
  new PromotionTaken(
    'civ4-promotions:unit/promotion-taken/mend',
    new Effect(halfMend)
  ),
];

export default getRules;
