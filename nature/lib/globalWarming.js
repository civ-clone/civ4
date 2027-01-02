"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warm = exports.warmTile = exports.chanceOfWarming = exports.timesWarmed = exports.countExplosion = exports.explosions = void 0;
const Terrains_1 = require("../../world/Terrains");
const TerrainFeatures_1 = require("../../world/TerrainFeatures");
const currentWorld_1 = require("../../world/lib/currentWorld");
const defines_1 = require("../../tables/defines");
const terrainTable_1 = require("../../world/terrainTable");
const state_1 = require("@civ-clone/base-global-warming/lib/state");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const onTile_1 = require("../../world/lib/onTile");
const layBare_1 = require("../../improvements/lib/layBare");
const putToWork_1 = require("../../culture/lib/putToWork");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const buildings_1 = require("../../buildings/lib/buildings");
const { GLOBAL_WARMING_FOREST, GLOBAL_WARMING_NUKE_WEIGHT, GLOBAL_WARMING_PROB, GLOBAL_WARMING_UNHEALTH_WEIGHT, } = defines_1.defines;
/** What a tile of nothing but its ground has to make for it to have any further to go. */
const WORTH_LOSING = 1;
const sum = ({ commerce = 0, food = 0, production = 0 } = {}) => commerce + food + production;
/** How many nuclear explosions there have been. Kept as the level of warming, which is saved, and never comes down here. */
const explosions = ({ pendingEffects, }) => (0, state_1.globalWarmingState)(pendingEffects).level;
exports.explosions = explosions;
/** There has been one more. */
const countExplosion = ({ pendingEffects, }) => {
    const state = (0, state_1.globalWarmingState)(pendingEffects);
    (0, state_1.setGlobalWarmingState)({ ...state, level: state.level + 1 }, pendingEffects);
};
exports.countExplosion = countExplosion;
/** How ill the buildings of everybody's cities make their people, all told. */
const illness = (game) => game.cities.entries().reduce((total, city) => {
    const working = (0, buildings_1.workingIn)(city, game);
    return working.some(({ entry }) => entry.buildingOnlyHealthy)
        ? total
        : working.reduce((sum, { entry }) => { var _a; return sum + Math.max(0, -((_a = entry.health) !== null && _a !== void 0 ? _a : 0)); }, total);
}, 0);
/** How often the world may warm in a turn: by what its cities do to it, for its size, and by every nuclear explosion. */
const timesWarmed = (tiles, game) => Math.floor((illness(game) * GLOBAL_WARMING_UNHEALTH_WEIGHT) / tiles) +
    Math.floor(((0, exports.explosions)(game) * GLOBAL_WARMING_NUKE_WEIGHT) / 100);
exports.timesWarmed = timesWarmed;
/** How likely each of them is to come to anything, in percent: the less, the more of `land` has woods on it. */
const chanceOfWarming = (land, game) => {
    const wooded = land.filter((tile) => game.terrainFeatures
        .getByTerrain(tile.terrain())
        .some((feature) => { var _a, _b; return ((_b = (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.growth) !== null && _b !== void 0 ? _b : 0) > 0; })).length;
    return (GLOBAL_WARMING_PROB -
        Math.floor((wooded * GLOBAL_WARMING_FOREST) / Math.max(1, land.length)));
};
exports.chanceOfWarming = chanceOfWarming;
/** What `tile` makes with nobody at work on it, but for what grows there. */
const madeBy = (tile, game) => {
    var _a;
    const entry = (0, terrainTable_1.terrainEntry)(tile.terrain());
    return (sum(entry === null || entry === void 0 ? void 0 : entry.yields) +
        ((0, onTile_1.isRiverSide)(tile, game.terrainFeatures)
            ? sum(entry === null || entry === void 0 ? void 0 : entry.riverYieldChange)
            : 0) +
        sum((_a = (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures)) === null || _a === void 0 ? void 0 : _a.entry.yieldChanges));
};
/** `tile` loses what grows on it, or else turns to desert, and what was made of it goes. Says whether it had any to lose. */
const warmTile = (tile, game) => {
    const grown = game.terrainFeatures
        .getByTerrain(tile.terrain())
        .filter((feature) => (0, terrainTable_1.featureEntry)(feature) !== null);
    if (grown.some((feature) => feature instanceof TerrainFeatures_1.Fallout)) {
        return false;
    }
    if (grown.length > 0) {
        (0, layBare_1.layBare)(tile, game);
        return true;
    }
    if (tile.terrain() instanceof Terrains_1.Desert || madeBy(tile, game) <= WORTH_LOSING) {
        return false;
    }
    (0, layBare_1.layBare)(tile, game);
    tile.setTerrain(new Terrains_1.Desert(game.rules));
    return true;
};
exports.warmTile = warmTile;
/** A turn's warming of the world, which those whose land it is are told of. */
const warm = (game) => {
    var _a, _b, _c;
    const tiles = (_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : [], times = tiles.length === 0 ? 0 : (0, exports.timesWarmed)(tiles.length, game);
    if (times === 0) {
        return;
    }
    const land = tiles.filter((tile) => tile.isLand()), chance = (0, exports.chanceOfWarming)(land, game), open = land.filter((tile) => game.cities.getByTile(tile) === null);
    for (let time = 0; time < times && open.length > 0; time++) {
        if (Math.floor(game.rng() * 100) >= chance) {
            continue;
        }
        const tile = open[Math.floor(game.rng() * open.length)];
        if ((0, exports.warmTile)(tile, game)) {
            const farmers = (_c = game.workedTiles.getByTile(tile)) === null || _c === void 0 ? void 0 : _c.city();
            if (farmers !== undefined) {
                (0, putToWork_1.putToWork)(farmers, game);
            }
            game.engine.emit('tile:warmed', tile, (0, TileOwner_1.holderOf)(tile));
        }
    }
};
exports.warm = warm;
exports.default = exports.warm;
//# sourceMappingURL=globalWarming.js.map