import * as classes from './Promotions';
import { PromotionEntry, promotions } from '../tables/promotions';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Unit from '@civ-clone/core-unit/Unit';
import { advanceOf } from '../science/advanceTable';
import { promotionsOf } from '@civ-clone/core-unit-promotion/promotions';

/** A promotion, with what the table says of it. */
export interface KnownPromotion {
  promotion: typeof Promotion;
  entry: PromotionEntry;
  /** Only a player who has this may choose it. */
  advance: typeof Advance | null;
}

/** Every promotion, in the order the game lists them. */
export const promotionTable: KnownPromotion[] = promotions.map((entry) => ({
  promotion: (classes as { [name: string]: typeof Promotion })[
    `${entry.key}Promotion`
  ],
  entry,
  advance:
    entry.techPrereq === undefined
      ? null
      : (advanceOf(entry.techPrereq) as typeof Advance),
}));

const entries = new Map<Function, PromotionEntry>(
  promotionTable.map(({ promotion, entry }) => [promotion, entry])
);

/** What the table says of each of `unit`'s promotions. */
export const promotionEntriesOf = (
  unit: Unit,
  { unitImprovements }: Pick<Game, 'unitImprovements'>
): PromotionEntry[] =>
  promotionsOf(unit, { unitImprovementRegistry: unitImprovements }).flatMap(
    ({ constructor }) => entries.get(constructor) ?? []
  );

/** The class `key` is, as the tables name it. */
export const promotionOf = (key: string): typeof Promotion =>
  promotionTable.find(({ entry }) => entry.key === key)!.promotion;
