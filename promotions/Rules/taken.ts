import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PromotionTaken from '@civ-clone/core-unit-promotion/Rules/PromotionTaken';
import Unit from '@civ-clone/core-unit/Unit';

/** A unit promoted is half mended by it. */
export const getRules = (): PromotionTaken[] => [
  new PromotionTaken(
    'civ4-promotions:unit/promotion-taken/mend',
    new Criterion((unit: Unit): boolean => unit.damage() > 0),
    new Effect((unit: Unit): void =>
      unit.setDamage(unit.damage() - Math.floor(unit.damage() / 2))
    )
  ),
];

export default getRules;
