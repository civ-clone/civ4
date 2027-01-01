"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const BattleFought_1 = require("@civ-clone/base-unit-action-attack/Rules/BattleFought");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const defines_1 = require("../../../tables/defines");
const territory_1 = require("../../../unit/lib/territory");
const tire_1 = require("../../lib/tire");
/** A battle tires both sides' people, and those of whoever lost the most, above all if they'd begun it. */
const getRules = (game) => [
    new BattleFought_1.default('civ4-war-weariness:unit/battle-fought', new Criterion_1.default((winner, loser) => !(0, territory_1.hidesNationality)(winner) && !(0, territory_1.hidesNationality)(loser)), new Effect_1.default((winner, loser, action) => {
        const won = winner.player(), lost = loser.player(), attackerLost = action.unit() === loser, tile = action.to();
        (0, tire_1.tire)(lost, won, tile, attackerLost
            ? defines_1.defines.WW_UNIT_KILLED_ATTACKING
            : defines_1.defines.WW_UNIT_KILLED_DEFENDING, game);
        (0, tire_1.tire)(won, lost, tile, attackerLost
            ? defines_1.defines.WW_KILLED_UNIT_DEFENDING
            : defines_1.defines.WW_KILLED_UNIT_ATTACKING, game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=battle-fought.js.map