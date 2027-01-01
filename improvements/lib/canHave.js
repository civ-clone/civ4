"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canHave = exports.growingOn = void 0;
const yield_1 = require("../../world/Rules/Tile/yield");
const irrigation_1 = require("./irrigation");
const onTile_1 = require("../../world/lib/onTile");
const terrainTable_1 = require("../../world/terrainTable");
const freshWater_1 = require("../../world/lib/freshWater");
const resourceOn_1 = require("../../resources/lib/resourceOn");
/** What grows on `tile`, or lies on it, that the features' table has. */
const growingOn = ({ terrainFeatures }, tile) => {
    var _a;
    return (_a = terrainFeatures
        .getByTerrain(tile.terrain())
        .map(terrainTable_1.featureEntry)
        .find((entry) => entry !== null)) !== null && _a !== void 0 ? _a : null;
};
exports.growingOn = growingOn;
/**
 * Whether `tile` is somewhere `player` could have the improvement, whatever is there now and whether or not they know
 *  how to make it. A resource it works, that they can see, is enough by itself. Otherwise it has to be a kind of place
 *  the table names, with all else the table asks for.
 */
const canHave = (game, tile, { improvement, entry }, player) => {
    var _a, _b, _c, _d, _e;
    const growing = (0, exports.growingOn)(game, tile), hill = (0, onTile_1.isHill)(tile, game.terrainFeatures);
    if (game.cities.getByTile(tile) !== null ||
        (0, onTile_1.isPeak)(tile) ||
        (growing === null || growing === void 0 ? void 0 : growing.impassable) ||
        (growing === null || growing === void 0 ? void 0 : growing.noImprovement) ||
        (entry.water === true) !== tile.isWater()) {
        return false;
    }
    const resource = (0, resourceOn_1.resourceKnownTo)(tile, player, game);
    if ((_a = entry.bonusTypeStructs) === null || _a === void 0 ? void 0 : _a.some(({ bonusMakesValid, bonusType }) => bonusMakesValid && bonusType === (resource === null || resource === void 0 ? void 0 : resource.entry.key))) {
        return true;
    }
    if ((entry.requiresFlatlands && hill) ||
        (entry.requiresFeature && growing === null)) {
        return false;
    }
    const ground = (_b = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _b === void 0 ? void 0 : _b.key;
    if (!((entry.hillsMakesValid && hill) ||
        (entry.freshWaterMakesValid &&
            (0, freshWater_1.hasFreshWater)(tile, game.terrainFeatures)) ||
        (entry.riverSideMakesValid && (0, onTile_1.isRiverSide)(tile, game.terrainFeatures)) ||
        (ground !== undefined && ((_c = entry.terrainMakesValids) === null || _c === void 0 ? void 0 : _c[ground]) === 1) ||
        (growing !== null && ((_d = entry.featureMakesValids) === null || _d === void 0 ? void 0 : _d[growing.key]) === 1))) {
        return false;
    }
    // One side of a stretch of river turns a mill, not both.
    if (entry.requiresRiverSide &&
        !tile
            .getAdjacent()
            .some((beside) => (0, onTile_1.riverBetween)(tile, beside, game.terrainFeatures) &&
            !game.tileImprovements
                .getByTile(beside)
                .some((other) => other instanceof improvement))) {
        return false;
    }
    const nature = (0, yield_1.natureOf)(tile, game.terrainFeatures, resource === null || resource === void 0 ? void 0 : resource.entry.yieldChanges);
    return (Object.entries((_e = entry.prereqNatureYields) !== null && _e !== void 0 ? _e : {}).every(([kind, least]) => nature[kind] >= least) &&
        (!entry.requiresIrrigation ||
            (0, irrigation_1.needsNoIrrigation)(game, player) ||
            (0, irrigation_1.hasIrrigation)(game, tile)));
};
exports.canHave = canHave;
exports.default = exports.canHave;
//# sourceMappingURL=canHave.js.map