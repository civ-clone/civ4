"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const enemies_1 = require("../../../diplomacy/lib/enemies");
const modifiers_1 = require("../../lib/modifiers");
const battle_1 = require("../../lib/battle");
const DefenderRank_1 = require("@civ-clone/core-unit/Rules/DefenderRank");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const NavalTransport_1 = require("@civ-clone/base-unit-type-naval-transport/NavalTransport");
const Strength_1 = require("@civ-clone/core-unit/Rules/Strength");
const fort_1 = require("../../../improvements/lib/fort");
const unitTable_1 = require("../../unitTable");
/**
 * What two units fight at: each what it has left of its strength, the defender's with everything that helps and hinders
 *  either of them. And which of those on a tile defends it: the one best able to against this attacker, and with the
 *  least aboard to lose.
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
        var _a, _b, _c, _d, _e, _f, _g;
        const worth = (unit, other) => {
            const [sure, chance] = (0, battle_1.firstStrikes)(unit, other, game);
            // Each round it strikes first in is worth 16%.
            return 1 + (16 * sure + 8 * chance) / 100;
        }, asset = (_b = (_a = (0, unitTable_1.unitEntry)(defender)) === null || _a === void 0 ? void 0 : _a.asset) !== null && _b !== void 0 ? _b : 1, aboard = defender instanceof NavalTransport_1.default
            ? defender
                .cargo()
                .reduce((total, unit) => { var _a, _b; return total + ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.asset) !== null && _b !== void 0 ? _b : 0); }, 0)
            : 0, 
        // One that the attacker goes for before the others, but not in a city.
        isTarget = !(0, fort_1.isCityTo)(defender.tile(), defender.player(), game) &&
            ((_g = (_d = (_c = (0, unitTable_1.unitEntry)(attacker)) === null || _c === void 0 ? void 0 : _c.unitCombatTargets) === null || _d === void 0 ? void 0 : _d[(_f = (_e = (0, unitTable_1.unitEntry)(defender)) === null || _e === void 0 ? void 0 : _e.combatType) !== null && _f !== void 0 ? _f : '']) !== null && _g !== void 0 ? _g : 0) > 0;
        return ([
            // Never somebody at peace with it, if there's an enemy there.
            (0, enemies_1.areEnemies)(attacker.player(), defender.player(), game),
            (0, battle_1.canDefend)(defender),
            isTarget,
            // Someone who has more to lose to it.
            (0, battle_1.canHurt)(attacker, defender),
        ].reduce((rank, first) => rank * 2 + (first ? 1 : 0), 0) *
            1e6 +
            ((defence.value() * worth(defender, attacker)) /
                worth(attacker, defender)) *
                (asset / (asset + aboard)));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=strength.js.map