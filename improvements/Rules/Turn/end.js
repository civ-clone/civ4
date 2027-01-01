"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.growthRate = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const End_1 = require("@civ-clone/core-turn-based-game/Rules/End");
const civics_1 = require("../../../civics/lib/civics");
const Growth_1 = require("../../Growth");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../../improvementTable");
/** How much what `player` has worked grows each turn: twice as much, for those who let everybody go free. */
const growthRate = (player, game) => Math.floor(Math.max(0, 100 +
    (0, civics_1.civicTotal)(player, ({ improvementUpgradeRateModifier }) => improvementUpgradeRateModifier, game)) / 100);
exports.growthRate = growthRate;
/** A Cottage somebody works becomes a Hamlet in time, and that a Village, and that a Town. */
const getRules = (game) => [
    new End_1.default('civ4-improvements:turn/end/growth', new Effect_1.default(() => game.tileImprovements.entries().forEach((improvement) => {
        var _a, _b;
        const { improvementUpgrade, upgradeTime } = (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry) !== null && _b !== void 0 ? _b : {}, tile = improvement.tile(), holder = (0, TileOwner_1.holderOf)(tile);
        if (improvementUpgrade === undefined ||
            holder === null ||
            !game.workedTiles.getByTile(tile)) {
            return;
        }
        if (game.extension(Growth_1.growths).add(improvement, (0, exports.growthRate)(holder, game)) >=
            (upgradeTime !== null && upgradeTime !== void 0 ? upgradeTime : 0)) {
            const Next = improvementTable_1.improvementTable.find(({ entry }) => entry.key === improvementUpgrade).improvement;
            new Next(tile, game.rules);
            game.engine.emit('tile-improvement:grown', tile, game.tileImprovements
                .getByTile(tile)
                .find((other) => other instanceof Next), improvement);
        }
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=end.js.map