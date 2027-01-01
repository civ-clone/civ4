"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.watered = exports.hasIrrigation = exports.isIrrigated = exports.isChannel = exports.needsNoIrrigation = void 0;
const forgetYields_1 = require("../../world/lib/forgetYields");
const advanceTable_1 = require("../../science/advanceTable");
const freshWater_1 = require("../../world/lib/freshWater");
const onTile_1 = require("../../world/lib/onTile");
const improvementTable_1 = require("../improvementTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const spreading = advanceTable_1.advanceTable.filter(({ entry }) => entry.irrigation), needless = advanceTable_1.advanceTable.filter(({ entry }) => entry.ignoreIrrigation), knowsAny = ({ playerResearch }, player, advances) => advances.some(({ advance }) => playerResearch.getByPlayer(player).completed(advance));
/** Whether `player` farms land with no water near. */
const needsNoIrrigation = (game, player) => knowsAny(game, player, needless);
exports.needsNoIrrigation = needsNoIrrigation;
/** Whether water could go on from `tile`, if it had any: across a farm, or a city that isn't on a hill. */
const isChannel = (game, tile) => (game.cities.getByTile(tile) !== null &&
    !(0, onTile_1.isHill)(tile, game.terrainFeatures)) ||
    game.tileImprovements
        .getByTile(tile)
        .some((improvement) => { var _a; return (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.carriesIrrigation; });
exports.isChannel = isChannel;
// And does, as its owner knows how.
const carries = (game, tile) => {
    if (!(0, exports.isChannel)(game, tile)) {
        return false;
    }
    const owner = game.extension(TileOwner_1.tileOwners).ownerOf(tile);
    return owner !== null && knowsAny(game, owner, spreading);
};
/**
 * Whether water has come to `tile`, across it and any number like it, from fresh water. It's the same for all that are
 *  joined, so it's worked out once for them together.
 */
const isIrrigated = (game, tile) => {
    const known = (0, forgetYields_1.rememberedOf)(game, 'irrigated'), before = known.get(tile);
    if (before !== undefined) {
        return before;
    }
    const channel = new Set(carries(game, tile) ? [tile] : []);
    for (const along of channel) {
        along
            .getNeighbours()
            .filter((beside) => !channel.has(beside) && carries(game, beside))
            .forEach((beside) => channel.add(beside));
    }
    const wet = [...channel].some((along) => (0, freshWater_1.hasFreshWater)(along, game.terrainFeatures));
    [tile, ...channel].forEach((along) => known.set(along, wet));
    return wet;
};
exports.isIrrigated = isIrrigated;
/** Whether `tile` has water to farm with: its own, or what comes from beside it. */
const hasIrrigation = (game, tile) => (0, freshWater_1.hasFreshWater)(tile, game.terrainFeatures) ||
    tile.getNeighbours().some((beside) => (0, exports.isIrrigated)(game, beside));
exports.hasIrrigation = hasIrrigation;
/**
 * The tiles whose water may be other than it was, if `tiles` have become a farm, a city, a lake or somebody's, or stopped
 *  being one: each farm joined to them, and what's beside those.
 */
const watered = (game, ...tiles) => {
    const channel = new Set(tiles), beside = new Set(tiles);
    for (const along of channel) {
        along.getNeighbours().forEach((next) => {
            beside.add(next);
            if ((0, exports.isChannel)(game, next)) {
                channel.add(next);
            }
        });
    }
    return [...beside];
};
exports.watered = watered;
//# sourceMappingURL=irrigation.js.map