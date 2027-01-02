import { CorporationEntry, corporations } from '../tables/corporations';
/** The corporation the tables call `key`. */
export declare const corporationCalled: (key: string) => CorporationEntry;
/** Whether two corporations are after any of the same resources: no city has room for both. */
export declare const isRival: (
  { key, prereqBonuses }: CorporationEntry,
  other: CorporationEntry
) => boolean;
export { corporations };
