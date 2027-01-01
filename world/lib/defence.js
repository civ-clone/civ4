"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hillDefence = exports.landDefence = void 0;
const terrainTable_1 = require("../terrainTable");
const defines_1 = require("../../tables/defines");
const onTile_1 = require("./onTile");
/** What `tile`'s woods give whoever defends it, or its ground where nothing grows, in percent. */
const landDefence = (tile, { terrainFeatures }) => {
    var _a, _b;
    const growing = terrainFeatures
        .getByTerrain(tile.terrain())
        .map(terrainTable_1.featureEntry)
        .find((entry) => entry !== null);
    return ((_b = (growing ? growing.defense : (_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.defense)) !== null && _b !== void 0 ? _b : 0);
};
exports.landDefence = landDefence;
/** What its hill does. */
const hillDefence = (tile, { terrainFeatures }) => ((0, onTile_1.isHill)(tile, terrainFeatures) ? defines_1.defines.HILLS_EXTRA_DEFENSE : 0);
exports.hillDefence = hillDefence;
//# sourceMappingURL=defence.js.map