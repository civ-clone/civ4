import { defines } from '../../tables/defines';
import { promoted } from '../../unit/lib/modifiers';
import {
  PromotionAllowed,
  PromotionRequirements,
} from '@civ-clone/core-unit-promotion/Rules/PromotionAllowed';
import { KnownPromotion, promotionOf, promotionTable } from '../promotionTable';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import PromotionClass from '@civ-clone/core-unit-promotion/Rules/PromotionClass';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unit/unitTable';

/**
 * Whether `known` is any use to `unit`, and so is one it follows from: a Machine Gun never attacks, and a ship with no
 *  shells to scatter scatters no more of them.
 */
const suits = (unit: Unit, known: KnownPromotion): boolean => {
  const entry = unitEntry(unit),
    { entry: promotion } = known,
    follows = (key: string): boolean =>
      suits(unit, promotionTable.find(({ entry }) => entry.key === key)!),
    either = [
      promotion.promotionPrereqOr1,
      promotion.promotionPrereqOr2,
    ].filter((key): key is string => key !== undefined);

  if (entry === null || entry.freePromotions?.[promotion.key]) {
    return true;
  }

  return !(
    (entry.onlyDefensive &&
      (promotion.cityAttack ||
        promotion.withdrawalChange ||
        promotion.collateralDamageChange ||
        promotion.blitz ||
        promotion.amphib ||
        promotion.river ||
        promotion.hillsAttack)) ||
    (entry.ignoreTerrainCost && promotion.moveDiscountChange) ||
    (entry.moves === 1 && promotion.blitz) ||
    (!(
      entry.collateralDamage &&
      entry.collateralDamageLimit &&
      entry.collateralDamageMaxUnits
    ) &&
      promotion.collateralDamageChange) ||
    (!entry.interceptionProbability && promotion.interceptChange) ||
    (promotion.promotionPrereq !== undefined &&
      !follows(promotion.promotionPrereq)) ||
    (either.length > 0 && !either.some(follows))
  );
};

/** Whether `unit` isn't yet as good as any can be at what `known` is for. */
const hasRoom = (
  unit: Unit,
  { entry: promotion }: KnownPromotion,
  game: Pick<Game, 'unitImprovements'>
): boolean => {
  const entry = unitEntry(unit);

  return (
    [
      [
        'withdrawalChange',
        entry?.withdrawalProb,
        defines.MAX_WITHDRAWAL_PROBABILITY,
      ],
      [
        'interceptChange',
        entry?.interceptionProbability,
        defines.MAX_INTERCEPTION_PROBABILITY,
      ],
      [
        'evasionChange',
        entry?.evasionProbability,
        defines.MAX_EVASION_PROBABILITY,
      ],
    ] as const
  ).every(
    ([change, own = 0, most]) =>
      !promotion[change] ||
      own + promoted(unit, change, game) + promotion[change]! <= most
  );
};

/**
 * Which promotions a unit may choose: those of its kind (Melee, Mounted…) that follow from what it has, once its player
 *  knows the advance for it. The one a Great General brings isn't chosen, and those that follow from it need it.
 */
export const getRules = (
  game: Pick<Game, 'playerResearch' | 'unitImprovements'>
): (PromotionAllowed | PromotionClass)[] => [
  new PromotionClass(
    'civ4-promotions:unit/promotion-class',
    new Effect(
      (UnitType: typeof Unit): string | null =>
        unitEntry(UnitType)?.combatType ?? null
    )
  ),
  new PromotionAllowed(
    'civ4-promotions:unit/promotion-allowed',
    new Effect(
      (
        PromotionType: typeof Promotion,
        unit: Unit | null
      ): PromotionRequirements | undefined => {
        const known = promotionTable.find(
          ({ promotion }) => promotion === PromotionType
        );

        if (
          known === undefined ||
          known.entry.leader ||
          (unit !== null &&
            !(suits(unit, known) && hasRoom(unit, known, game))) ||
          (known.advance !== null &&
            unit !== null &&
            !game.playerResearch
              .getByPlayer(unit.player())
              .completed(known.advance))
        ) {
          return undefined;
        }

        const { promotionPrereq, promotionPrereqOr1, promotionPrereqOr2 } =
            known.entry,
          either = [promotionPrereqOr1, promotionPrereqOr2].flatMap((key) =>
            key === undefined ? [] : promotionOf(key)
          );

        return {
          classes: Object.keys(known.entry.unitCombats),
          needs: [
            ...(promotionPrereq === undefined
              ? []
              : [promotionOf(promotionPrereq)]),
            ...(either.length === 0 ? [] : [either]),
          ],
        };
      }
    )
  ),
];

export default getRules;
