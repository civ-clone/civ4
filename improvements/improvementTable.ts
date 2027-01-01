import * as tileImprovements from './TileImprovements';
import { BuildEntry, builds } from '../tables/builds';
import { ImprovementEntry, improvements } from '../tables/improvements';
import { RouteEntry, routes } from '../tables/routes';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';

const classOf = (key: string): typeof TileImprovement | undefined =>
  (tileImprovements as { [name: string]: typeof TileImprovement })[key];

/** An improvement with what the table says of it, and of building it. What nobody builds (a Hamlet) has no `build`. */
export interface KnownImprovement {
  improvement: typeof TileImprovement;
  entry: ImprovementEntry;
  build: BuildEntry | null;
}

/** The same of a road. */
export interface KnownRoute {
  improvement: typeof TileImprovement;
  entry: RouteEntry;
  build: BuildEntry;
}

/** Everything people make of a tile. The table also has what a worked tile looks like, ruins and villages to find, which aren't. */
export const improvementTable: KnownImprovement[] = improvements
  .filter(({ key }) => classOf(key) !== undefined)
  .map((entry) => ({
    improvement: classOf(entry.key)!,
    entry,
    build:
      builds.find(({ improvementType }) => improvementType === entry.key) ??
      null,
  }));

export const routeTable: KnownRoute[] = routes.map((entry) => ({
  improvement: classOf(entry.key)!,
  entry,
  build: builds.find(({ routeType }) => routeType === entry.key)!,
}));

export const knownImprovement = (
  improvement: TileImprovement | typeof TileImprovement
): KnownImprovement | null =>
  improvementTable.find(
    ({ improvement: ImprovementType }) =>
      improvement === ImprovementType || improvement instanceof ImprovementType
  ) ?? null;

export const knownRoute = (
  improvement: TileImprovement | typeof TileImprovement
): KnownRoute | null =>
  routeTable.find(
    ({ improvement: ImprovementType }) =>
      improvement === ImprovementType || improvement instanceof ImprovementType
  ) ?? null;

/** The last of what `known` grows into: itself, if it doesn't grow. */
export const grownUp = (known: KnownImprovement): KnownImprovement => {
  const next = improvementTable.find(
    ({ entry }) => entry.key === known.entry.improvementUpgrade
  );

  return next === undefined ? known : grownUp(next);
};
