import { CorporationEntry, corporations } from '../tables/corporations';

const byKey = new Map<string, CorporationEntry>(
  corporations.map((entry) => [entry.key, entry])
);

/** The corporation the tables call `key`. */
export const corporationCalled = (key: string): CorporationEntry =>
  byKey.get(key)!;

/** Whether two corporations are after any of the same resources: no city has room for both. */
export const isRival = (
  { key, prereqBonuses }: CorporationEntry,
  other: CorporationEntry
): boolean =>
  key !== other.key &&
  prereqBonuses.some((resource) => other.prereqBonuses.includes(resource));

export { corporations };
