"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warm = exports.warmTile = exports.chanceOfWarming = exports.timesWarmed = exports.countExplosion = exports.explosions = void 0;
const Terrains_1 = require("../../world/Terrains");
const TerrainFeatures_1 = require("../../world/TerrainFeatures");
const globalWarming_1 = require("@civ-clone/base-global-warming/lib/globalWarming");
const currentWorld_1 = require("../../world/lib/currentWorld");
const defines_1 = require("../../tables/defines");
const terrainTable_1 = require("../../world/terrainTable");
const state_1 = require("@civ-clone/base-global-warming/lib/state");
const layBare_1 = require("../../improvements/lib/layBare");
const yield_1 = require("../../world/Rules/Tile/yield");
const putToWork_1 = require("../../culture/lib/putToWork");
const buildings_1 = require("../../buildings/lib/buildings");
const { GLOBAL_WARMING_FOREST, GLOBAL_WARMING_NUKE_WEIGHT, GLOBAL_WARMING_PROB, GLOBAL_WARMING_UNHEALTH_WEIGHT, } = defines_1.defines;
/** What a tile of nothing but its ground has to make for it to have any further to go. */
const WORTH_LOSING = 1;
/** How many nuclear explosions there have been. Kept as the level of warming, which is saved, and never comes down here. */
const explosions = ({ pendingEffects, }) => (0, state_1.globalWarmingState)(pendingEffects).level;
exports.explosions = explosions;
/** There has been one more. */
const countExplosion = ({ pendingEffects, }) => {
    const state = (0, state_1.globalWarmingState)(pendingEffects);
    (0, state_1.setGlobalWarmingState)({ ...state, level: state.level + 1 }, pendingEffects);
};
exports.countExplosion = countExplosion;
/**
 * How ill the buildings of everybody's cities make their people, all told. One that keeps them from it, as a Recycling
 *  Center does, doesn't help the world.
 */
const illness = (game) => game.cities
    .entries()
    .flatMap((city) => (0, buildings_1.workingIn)(city, game))
    .reduce((total, { entry }) => { var _a; return total + Math.max(0, -((_a = entry.health) !== null && _a !== void 0 ? _a : 0)); }, 0);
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
/** What `tile` makes with nobody at work on it, and whatever there is in it left out. */
const madeBy = (tile, game) => Object.values((0, yield_1.natureOf)(tile, game.terrainFeatures)).reduce((total, amount) => total + amount, 0);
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
/** A turn's warming of the world: what has changed is told of all together, as other games tell of theirs. */
const warm = (game) => {
    var _a, _b, _c;
    const tiles = (_b = (_a = (0, currentWorld_1.currentWorld)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries()) !== null && _b !== void 0 ? _b : [], times = tiles.length === 0 ? 0 : (0, exports.timesWarmed)(tiles.length, game);
    if (times === 0) {
        return;
    }
    const land = tiles.filter((tile) => tile.isLand()), chance = (0, exports.chanceOfWarming)(land, game), open = land.filter((tile) => game.cities.getByTile(tile) === null);
    const changed = new Set();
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
            changed.add(tile);
        }
    }
    if (changed.size === 0) {
        return;
    }
    const state = (0, state_1.globalWarmingState)(game.pendingEffects), warmings = state.warmings + 1;
    (0, state_1.setGlobalWarmingState)({ ...state, warmings }, game.pendingEffects);
    game.engine.emit(globalWarming_1.GLOBAL_WARMING, warmings, [...changed]);
};
exports.warm = warm;
exports.default = exports.warm;
//# sourceMappingURL=globalWarming.js.map