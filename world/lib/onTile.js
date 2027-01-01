"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.riverBetween = exports.isRiverSide = exports.isPeak = exports.isHill = exports.featureOn = void 0;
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
/** Whether a river runs between `from` and `to`, two tiles beside each other: one that's crossed to go from one to the other. */
const riverBetween = (from, to, terrainFeatureRegistry) => {
    var _a, _b;
    return ((_b = (_a = (0, exports.featureOn)(from, TerrainFeatures_1.River, terrainFeatureRegistry)) === null || _a === void 0 ? void 0 : _a.edges()) !== null && _b !== void 0 ? _b : []).some((edge) => from.neighbour(edge) === to);
};
exports.riverBetween = riverBetween;
//# sourceMappingURL=onTile.js.map