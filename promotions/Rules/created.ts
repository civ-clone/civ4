import Created from '@civ-clone/core-unit/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { promotionOf } from '../promotionTable';
import { traitsOf } from '../../civilizations/lib/traits';
import { unitEntry } from '../../unit/unitTable';

/** What `unit` has for nothing: a Woodsman's ways for a Gallic warrior, and what its player's leader teaches its kind. */
export const freePromotionsOf = (unit: Unit): string[] => {
  const entry = unitEntry(unit);

  return [
    ...new Set([
      ...Object.keys(entry?.freePromotions ?? {}),
      ...traitsOf(unit.player()).flatMap(
        ({ freePromotions, freePromotionUnitCombats }) =>
          freePromotionUnitCombats?.[entry?.combatType ?? '']
            ? Object.keys(freePromotions ?? {})
            : []
      ),
    ]),
  ];
};

/** What units have from the start. */
export const getRules = ({
  rules,
  unitImprovements,
}: Pick<Game, 'rules' | 'unitImprovements'>): Created[] => [
  new Created(
    'civ4-promotions:unit/created/free-promotions',
    new Effect((unit: Unit): void =>
      freePromotionsOf(unit).forEach((key) =>
        grantPromotion(unit, promotionOf(key), 'event', {
          ruleRegistry: rules,
          unitImprovementRegistry: unitImprovements,
        })
      )
    )
  ),
];

export default getRules;
