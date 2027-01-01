"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.riverJoins = void 0;
const TerrainFeatures_1 = require("../TerrainFeatures");
const onTile_1 = require("./onTile");
// The edges of a tile a river has to be along to lead on the way to the next, and the other way about.
const along = [
    ['n', 's', 'e', 'w'],
    ['e', 'w', 'n', 's'],
    ['ne', 'sw', 'n', 'e'],
    ['se', 'nw', 's', 'e'],
    ['s', 'n', 'e', 'w'],
    ['w', 'e', 'n', 's'],
    ['sw', 'ne', 's', 'w'],
    ['nw', 'se', 'n', 'w'],
];
/**
 * Whether a river leads from one tile to one beside it or at its corner: it runs along an edge of either that comes to
 *  the corner, or to either end of the edge, that they share.
 */
const riverJoins = (from, to, terrainFeatureRegistry) => along.some(([there, back, ...edges]) => {
    if (from.neighbour(there) !== to) {
        return false;
    }
    return [
        [from, edges],
        [to, backEdges(back)],
    ].some(([tile, wanted]) => {
        var _a, _b;
        return ((_b = (_a = (0, onTile_1.featureOn)(tile, TerrainFeatures_1.River, terrainFeatureRegistry)) === null || _a === void 0 ? void 0 : _a.edges()) !== null && _b !== void 0 ? _b : []).some((edge) => wanted.includes(edge));
    });
});
exports.riverJoins = riverJoins;
const backEdges = (back) => along.find(([there]) => there === back).slice(2);
exports.default = exports.riverJoins;
//# sourceMappingURL=riverJoins.js.map