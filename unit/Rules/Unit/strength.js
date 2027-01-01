"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const modifiers_1 = require("../../lib/modifiers");
const battle_1 = require("../../lib/battle");
const DefenderRank_1 = require("@civ-clone/core-unit/Rules/DefenderRank");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Strength_1 = require("@civ-clone/core-unit/Rules/Strength");
const defines_1 = require("../../../tables/defines");
const unitTable_1 = require("../../unitTable");
/**
 * What two units fight at: each what it has left of its strength, the defender's with everything that helps and hinders
 *  either of them. And which of those on a tile defends it: the one best able to against this attacker, with no cargo to lose.
 */
const getRules = (game) => [
    new Strength_1.default('civ4-unit:unit/strength', new Effect_1.default((attacker, defender, attack, defence) => {
        var _a, _b;
        attack.set(attack.value() > 0
            ? (0, battle_1.attackOf)(attacker, game) * (0, battle_1.soundness)(attacker)
            : 0);
        defence.set((0, modifiers_1.modified)((_b = (_a = (0, unitTable_1.unitEntry)(defender)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0, (0, modifiers_1.totalOf)((0, modifiers_1.defenceModifiers)(defender, attacker, game))) * (0, battle_1.soundness)(defender));
    })),
    new DefenderRank_1.default('civ4-unit:unit/defender-rank', new Effect_1.default((attacker, defender, attack, defence) => {
        var _a, _b, _c, _d;
        const worth = (unit, other) => {
            const [sure, chance] = (0, battle_1.firstStrikes)(unit, other, game);
            return (1 + ((sure * 2 + chance) * ((defines_1.defines.COMBAT_DAMAGE * 2) / 5)) / 100);
        };
        return (
        // One that the attacker goes for before the others is who it meets.
        (((_b = (_a = (0, unitTable_1.unitEntry)(attacker)) === null || _a === void 0 ? void 0 : _a.unitCombatTargets) === null || _b === void 0 ? void 0 : _b[(_d = (_c = (0, unitTable_1.unitEntry)(defender)) === null || _c === void 0 ? void 0 : _c.combatType) !== null && _d !== void 0 ? _d : ''])
            ? 1e6
            : 0) +
            (defence.value() * worth(defender, attacker)) /
                worth(attacker, defender));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=strength.js.map