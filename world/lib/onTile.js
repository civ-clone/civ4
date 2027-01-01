"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isOnRiver = exports.riverBetween = exports.isRiverSide = exports.isPeak = exports.isHill = exports.featureOn = void 0;
const TerrainFeatures_1 = require("../TerrainFeatures");
const Terrains_1 = require("../Terrains");
/** The `FeatureType` on `tile`, or nothing. */
const featureOn = (tile, FeatureType, terrainFeatureRegistry) => {
    var _a;
    return (_a = terrainFeatureRegistry
        .getByTerrain(tile.terrain())
        .find((feature) => feature instanceof FeatureType)) !== null && _a !== void 0 ? _a : null;
};
exports.featureOn = featureOn;
const isHill = (tile, terrainFeatureRegistry) => (0, exports.featureOn)(tile, TerrainFeatures_1.Hill, terrainFeatureRegistry) !== null;
exports.isHill = isHill;
const isPeak = (tile) => tile.terrain() instanceof Terrains_1.Mountains;
exports.isPeak = isPeak;
/** Whether a river runs along any of `tile`'s edges. */
const isRiverSide = (tile, terrainFeatureRegistry) => (0, exports.featureOn)(tile, TerrainFeatures_1.River, terrainFeatureRegistry) !== null;
exports.isRiverSide = isRiverSide;
const corners = [
    ['nw', 'n', 'w'],
    ['ne', 'n', 'e'],
    ['se', 's', 'e'],
    ['sw', 's', 'w'],
];
// Whether a river runs along the edge between two tiles side by side.
const edgeBetween = (from, to, terrainFeatureRegistry) => {
    var _a, _b;
    return ((_b = (_a = (0, exports.featureOn)(from, TerrainFeatures_1.River, terrainFeatureRegistry)) === null || _a === void 0 ? void 0 : _a.edges()) !== null && _b !== void 0 ? _b : []).some((edge) => from.neighbour(edge) === to);
};
/**
 * Whether a river is crossed to go from `from` to `to`, a tile beside it or at its corner. Across a corner, it's crossed
 *  if there's no way round by either of the tiles between without crossing it, or the water it comes to.
 */
const riverBetween = (from, to, terrainFeatureRegistry) => {
    if (from.isWater() || to.isWater()) {
        return false;
    }
    if (edgeBetween(from, to, terrainFeatureRegistry)) {
        return true;
    }
    const corner = corners.find(([direction]) => from.neighbour(direction) === to);
    if (corner === undefined) {
        return false;
    }
    const ways = corner.slice(1).map((direction) => from.neighbour(direction)), crosses = (way) => way !== null &&
        (edgeBetween(from, way, terrainFeatureRegistry) ||
            edgeBetween(way, to, terrainFeatureRegistry));
    return (ways.some(crosses) &&
        ways.every((way) => way === null || way.isWater() || crosses(way)));
};
exports.riverBetween = riverBetween;
/** Whether `tile` is on a river: it runs along one of its edges, or turns at one of its corners, so that it's crossed to go on from there. */
const isOnRiver = (tile, terrainFeatureRegistry) => (0, exports.isRiverSide)(tile, terrainFeatureRegistry) ||
    corners.some(([direction]) => {
        const across = tile.neighbour(direction);
        return (across !== null && (0, exports.riverBetween)(tile, across, terrainFeatureRegistry));
    });
exports.isOnRiver = isOnRiver;
//# sourceMappingURL=onTile.js.map