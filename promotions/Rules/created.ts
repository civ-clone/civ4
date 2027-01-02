import { PROMOTION, fortunesOf } from '../../events/Fortune';
import Created from '@civ-clone/core-unit/Rules/Created';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { promotionOf } from '../promotionTable';
import { traitsOf } from '../../civilizations/lib/traits';
import { unitEntry } from '../../unit/unitTable';

/** What `unit` has for nothing: a Woodsman's ways for a Gallic warrior, what its player's leader teaches its kind, and what has come to be known of how. */
export const freePromotionsOf = (
  unit: Unit,
  game: Pick<Game, 'extension'>
): string[] => {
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
      ...[entry?.combatType, entry?.class].flatMap((kind) =>
        kind === undefined
          ? []
          : fortunesOf(unit.player(), `${PROMOTION}${kind}:`, game).map(
              ([key]) => key
            )
      ),
    ]),
  ];
};

/** What units have from the start. */
export const getRules = (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
): Created[] => [
  new Created(
    'civ4-promotions:unit/created/free-promotions',
    new Effect((unit: Unit): void =>
      freePromotionsOf(unit, game).forEach((key) =>
        grantPromotion(unit, promotionOf(key), 'event', {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        })
      )
    )
  ),
];

export default getRules;
