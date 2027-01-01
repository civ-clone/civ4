import { BonusEntry } from '../tables/bonuses';
import Advance from '@civ-clone/core-science/Advance';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
/** A resource, with what the table says of it and the advances that matter to it. */
export interface KnownResource {
  resource: typeof TerrainFeature;
  entry: BonusEntry;
  /** Nobody sees it, or has anything of it, without this. */
  revealedBy: typeof Advance | null;
  /** A city on it, or a route from it, has it only with this. */
  tradedWith: typeof Advance | null;
  /** It's no use to anybody who has this. */
  obsoleteWith: typeof Advance | null;
}
/** Every resource, in the order the game lists them. */
export declare const resourceTable: KnownResource[];
/** What's known of `feature`, or nothing of one that isn't a resource. */
export declare const knownResource: (
  feature: TerrainFeature
) => KnownResource | null;
