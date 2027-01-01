import Created from '@civ-clone/core-unit/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { promotionOf } from '../promotionTable';
import { unitEntry } from '../../unit/unitTable';

/** What some units have from the start: a Woodsman's ways for a Gallic warrior, and so on. */
export const getRules = ({
  rules,
  unitImprovements,
}: Pick<Game, 'rules' | 'unitImprovements'>): Created[] => [
  new Created(
    'civ4-promotions:unit/created/free-promotions',
    new Effect((unit: Unit): void =>
      Object.keys(unitEntry(unit)?.freePromotions ?? {}).forEach((key) =>
        grantPromotion(unit, promotionOf(key), 'event', {
          ruleRegistry: rules,
          unitImprovementRegistry: unitImprovements,
        })
      )
    )
  ),
];

export default getRules;
