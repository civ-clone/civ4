import { River as Watercourse } from '@civ-clone/base-terrain-feature-river/River';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';

export { Oasis } from '@civ-clone/base-terrain-feature-oasis/Oasis';

// What lies over a tile's ground here. Another game makes terrains of some of these, so that a tile is either Hills or
//  Forest; here it's Grassland, say, that may be both hilly and wooded. Those save under names of their own.

/** Raised ground. */
export class Hill extends TerrainFeature {}

export class Forest extends TerrainFeature {
  static readonly type: string = 'ForestFeature';
}

export class Jungle extends TerrainFeature {
  static readonly type: string = 'JungleFeature';
}

/** Desert that a river floods. */
export class FloodPlains extends TerrainFeature {}

/** Ice on the sea, which no ship passes. */
export class SeaIce extends TerrainFeature {}

/** What a nuclear explosion leaves. */
export class Fallout extends TerrainFeature {
  static readonly type: string = 'FalloutFeature';
}

/**
 * A river along some of a tile's edges. It's between two tiles, so each has one, and names the edge from its own side:
 *  the `e` of one is the `w` of the next.
 */
export class River extends Watercourse {
  static readonly type: string = 'EdgeRiver';

  private _edges: string[];

  constructor(terrain: Terrain, edges: string[] = []) {
    super(terrain);

    this._edges = [...edges];

    this.addKey('edges');
  }

  clone(terrain: Terrain = this.terrain()): River {
    return new River(terrain, this._edges);
  }

  /** The edges it runs along, by the direction across each. */
  edges(): string[] {
    return [...this._edges];
  }

  /** Has it run along `edge` too. */
  addEdge(edge: string): void {
    if (!this._edges.includes(edge)) {
      this._edges.push(edge);
    }
  }
}
