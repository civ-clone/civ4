"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isByWater = void 0;
const defines_1 = require("../../tables/defines");
const waterBody_1 = require("@civ-clone/base-barbarians/lib/waterBody");
/** Whether `tile` is by a stretch of water of at least `size` tiles: a sea's, unless it's said. */
const isByWater = (tile, size = defines_1.defines.MIN_WATER_SIZE_FOR_OCEAN) => tile
    .getNeighbours()
    .some((beside) => beside.isWater() && (0, waterBody_1.default)(beside, size));
exports.isByWater = isByWater;
exports.default = exports.isByWater;
//# sourceMappingURL=isByWater.js.map