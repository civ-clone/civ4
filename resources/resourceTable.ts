import byClass from '../lib/byClass';
import * as resources from './Resources';
import { BonusEntry, bonuses } from '../tables/bonuses';
import Advance from '@civ-clone/core-science/Advance';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { advanceOf } from '../science/advanceTable';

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

// The classes that are called something else here, as games that had them first do.
const named: { [key: string]: string } = {
    Aluminum: 'Aluminium',
    Cow: 'Cattle',
    Dye: 'Dyes',
    Fur: 'Furs',
    Spices: 'Spice',
    Whale: 'Whales',
  },
  advanceIf = (key: string | undefined): typeof Advance | null =>
    key === undefined ? null : advanceOf(key);

/** Every resource, in the order the game lists them. */
export const resourceTable: KnownResource[] = bonuses.map((entry) => ({
  resource: (resources as { [name: string]: typeof TerrainFeature })[
    named[entry.key] ?? entry.key
  ],
  entry,
  revealedBy: advanceIf(entry.techReveal),
  tradedWith: advanceIf(entry.techCityTrade),
  obsoleteWith: advanceIf(entry.techObsolete),
}));

const resourceOf = byClass(resourceTable, ({ resource }) => resource);

/** What's known of `feature`, or nothing of one that isn't a resource. */
export const knownResource = (feature: TerrainFeature): KnownResource | null =>
  resourceOf(feature);
