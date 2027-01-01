import { BuildEntry } from '../tables/builds';
import { ImprovementEntry } from '../tables/improvements';
import { RouteEntry } from '../tables/routes';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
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
export declare const improvementTable: KnownImprovement[];
export declare const routeTable: KnownRoute[];
export declare const knownImprovement: (
  improvement: TileImprovement | typeof TileImprovement
) => KnownImprovement | null;
export declare const knownRoute: (
  improvement: TileImprovement | typeof TileImprovement
) => KnownRoute | null;
/** The last of what `known` grows into: itself, if it doesn't grow. */
export declare const grownUp: (known: KnownImprovement) => KnownImprovement;
