"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const Growth_1 = require("../../Growth");
const change_1 = require("../../lib/change");
const improvementTable_1 = require("../../improvementTable");
/** An improvement that's taken away is gone. One that's pillaged may leave something: a Town, a Village. */
const getRules = (game) => {
    const there = new Criterion_1.default((tile, improvement) => game.tileImprovements.getByTile(tile).includes(improvement)), takeAway = (tile, improvement) => {
        game.tileImprovements.unregister(improvement);
        game.extension(Growth_1.growths).forget(improvement);
        (0, change_1.improvementChanged)(game, tile, improvement);
    };
    return [
        new Removed_1.default('civ4-improvements:tile-improvement/removed', there, new Effect_1.default((tile, improvement) => {
            takeAway(tile, improvement);
            game.engine.emit('tile-improvement:removed', tile, improvement);
        })),
        new Pillaged_1.default('civ4-improvements:tile-improvement/pillaged', there, new Effect_1.default((tile, improvement) => {
            const left = improvementTable_1.improvementTable.find(({ entry }) => {
                var _a;
                return entry.key ===
                    ((_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.improvementPillage);
            });
            takeAway(tile, improvement);
            game.engine.emit('tile-improvement:pillaged', tile, improvement);
            if (left !== undefined) {
                new left.improvement(tile, game.rules);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=removed.js.map