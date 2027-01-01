import { River as Watercourse } from '@civ-clone/base-terrain-feature-river/River';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
export { Oasis } from '@civ-clone/base-terrain-feature-oasis/Oasis';
/** Raised ground. */
export declare class Hill extends TerrainFeature {}
export declare class Forest extends TerrainFeature {
  static readonly type: string;
}
export declare class Jungle extends TerrainFeature {
  static readonly type: string;
}
/** Desert that a river floods. */
export declare class FloodPlains extends TerrainFeature {}
/** Ice on the sea, which no ship passes. */
export declare class SeaIce extends TerrainFeature {}
/** What a nuclear explosion leaves. */
export declare class Fallout extends TerrainFeature {
  static readonly type: string;
}
/**
 * A river along some of a tile's edges. It's between two tiles, so each has one, and names the edge from its own side:
 *  the `e` of one is the `w` of the next.
 */
export declare class River extends Watercourse {
  static readonly type: string;
  private _edges;
  constructor(terrain: Terrain, edges?: string[]);
  clone(terrain?: Terrain): River;
  /** The edges it runs along, by the direction across each. */
  edges(): string[];
  /** Has it run along `edge` too. */
  addEdge(edge: string): void;
}
