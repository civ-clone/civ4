"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasFreshWater = exports.isLake = void 0;
const TerrainFeatures_1 = require("../TerrainFeatures");
const defines_1 = require("../../tables/defines");
const waterBody_1 = require("./waterBody");
const onTile_1 = require("./onTile");
/** Whether `tile` is water in a body no larger than a lake's. */
const isLake = (tile) => tile.isWater() && (0, waterBody_1.waterBodyOf)(tile).size <= defines_1.defines.LAKE_MAX_AREA_SIZE;
exports.isLake = isLake;
/** Whether `tile` is land with fresh water: a river by it, or a lake or an oasis on it or beside it. */
const hasFreshWater = (tile, terrainFeatureRegistry) => tile.isLand() &&
    !(0, onTile_1.isPeak)(tile) &&
    ((0, onTile_1.isOnRiver)(tile, terrainFeatureRegistry) ||
        [tile, ...tile.getNeighbours()].some((beside) => (0, exports.isLake)(beside) ||
            (0, onTile_1.featureOn)(beside, TerrainFeatures_1.Oasis, terrainFeatureRegistry) !== null));
exports.hasFreshWater = hasFreshWater;
exports.default = exports.hasFreshWater;
//# sourceMappingURL=freshWater.js.map