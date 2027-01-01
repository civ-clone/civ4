import { PromotionEntry } from '../tables/promotions';
import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Unit from '@civ-clone/core-unit/Unit';
/** A promotion, with what the table says of it. */
export interface KnownPromotion {
  promotion: typeof Promotion;
  entry: PromotionEntry;
  /** Only a player who has this may choose it. */
  advance: typeof Advance | null;
}
/** Every promotion, in the order the game lists them. */
export declare const promotionTable: KnownPromotion[];
/** What the table says of each of `unit`'s promotions. */
export declare const promotionEntriesOf: (
  unit: Unit,
  { unitImprovements }: Pick<Game, 'unitImprovements'>
) => PromotionEntry[];
/** The class `key` is, as the tables name it. */
export declare const promotionOf: (key: string) => typeof Promotion;
