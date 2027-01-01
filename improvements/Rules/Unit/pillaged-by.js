"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const PillagedBy_1 = require("@civ-clone/base-unit-action-pillage/Rules/PillagedBy");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../../improvementTable");
/** There's gold in pillaging what isn't one's own and more of it in a Town than a Farm. */
const getRules = (game) => [
    new PillagedBy_1.default('civ4-improvements:unit/pillaged-by/gold', new Criterion_1.default((unit, tile) => (0, TileOwner_1.holderOf)(tile) !== unit.player()), new Effect_1.default((unit, tile, improvement) => {
        var _a, _b;
        const most = (_b = (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.pillageGold) !== null && _b !== void 0 ? _b : 0, gold = Math.floor(most * game.rng()) + Math.floor(most * game.rng());
        if (gold > 0) {
            game.playerTreasuries
                .getByPlayerAndType(unit.player(), Yields_1.Gold)
                .add(new Yields_1.Gold(gold));
            game.engine.emit('unit:pillaged-gold', unit, tile, gold);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pillaged-by.js.map