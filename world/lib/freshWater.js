"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasFreshWater = exports.isLake = void 0;
const TerrainFeatures_1 = require("../TerrainFeatures");
const defines_1 = require("../../tables/defines");
const onTile_1 = require("./onTile");
/** Whether `tile` is water in a body no larger than a lake's. Counted only as far as it takes to tell. */
const isLake = (tile) => {
    if (!tile.isWater()) {
        return false;
    }
    const body = new Set([tile]);
    for (const water of body) {
        if (body.size > defines_1.defines.LAKE_MAX_AREA_SIZE) {
            return false;
        }
        water
            .getNeighbours()
            .filter((beside) => beside.isWater())
            .forEach((beside) => body.add(beside));
    }
    return body.size <= defines_1.defines.LAKE_MAX_AREA_SIZE;
};
exports.isLake = isLake;
/** Whether `tile` is land with fresh water: a river along it, or a lake or an oasis on it or beside it. */
const hasFreshWater = (tile, terrainFeatureRegistry) => tile.isLand() &&
    !(0, onTile_1.isPeak)(tile) &&
    ((0, onTile_1.isRiverSide)(tile, terrainFeatureRegistry) ||
        [tile, ...tile.getNeighbours()].some((beside) => (0, exports.isLake)(beside) ||
            (0, onTile_1.featureOn)(beside, TerrainFeatures_1.Oasis, terrainFeatureRegistry) !== null));
exports.hasFreshWater = hasFreshWater;
exports.default = exports.hasFreshWater;
//# sourceMappingURL=freshWater.js.map