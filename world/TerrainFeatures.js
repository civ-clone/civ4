"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.River = exports.Fallout = exports.SeaIce = exports.FloodPlains = exports.Jungle = exports.Forest = exports.Hill = exports.Oasis = void 0;
const River_1 = require("@civ-clone/base-terrain-feature-river/River");
const TerrainFeature_1 = require("@civ-clone/core-terrain-feature/TerrainFeature");
var Oasis_1 = require("@civ-clone/base-terrain-feature-oasis/Oasis");
Object.defineProperty(exports, "Oasis", { enumerable: true, get: function () { return Oasis_1.Oasis; } });
// What lies over a tile's ground here. Another game makes terrains of some of these, so that a tile is either Hills or
//  Forest; here it's Grassland, say, that may be both hilly and wooded. Those save under names of their own.
/** Raised ground. */
class Hill extends TerrainFeature_1.default {
}
exports.Hill = Hill;
class Forest extends TerrainFeature_1.default {
}
exports.Forest = Forest;
Forest.type = 'ForestFeature';
class Jungle extends TerrainFeature_1.default {
}
exports.Jungle = Jungle;
Jungle.type = 'JungleFeature';
/** Desert that a river floods. */
class FloodPlains extends TerrainFeature_1.default {
}
exports.FloodPlains = FloodPlains;
/** Ice on the sea, which no ship passes. */
class SeaIce extends TerrainFeature_1.default {
}
exports.SeaIce = SeaIce;
/** What a nuclear explosion leaves. */
class Fallout extends TerrainFeature_1.default {
}
exports.Fallout = Fallout;
Fallout.type = 'FalloutFeature';
/**
 * A river along some of a tile's edges. It's between two tiles, so each has one, and names the edge from its own side:
 *  the `e` of one is the `w` of the next.
 */
class River extends River_1.River {
    constructor(terrain, edges = []) {
        super(terrain);
        this._edges = [...edges];
        this.addKey('edges');
    }
    clone(terrain = this.terrain()) {
        return new River(terrain, this._edges);
    }
    /** The edges it runs along, by the direction across each. */
    edges() {
        return [...this._edges];
    }
    /** Has it run along `edge` too. */
    addEdge(edge) {
        if (!this._edges.includes(edge)) {
            this._edges.push(edge);
        }
    }
}
exports.River = River;
River.type = 'EdgeRiver';
//# sourceMappingURL=TerrainFeatures.js.map