"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sideOf = exports.withdrawal = exports.firstStrikes = exports.attackOf = exports.canHurt = exports.canDefend = exports.soundness = exports.fight = exports.termsOf = void 0;
const modifiers_1 = require("./modifiers");
const Land_1 = require("@civ-clone/base-unit-type-land/Land");
const Naval_1 = require("@civ-clone/base-unit-type-naval/Naval");
const defines_1 = require("../../tables/defines");
const unitTable_1 = require("../unitTable");
const { COMBAT_DAMAGE, COMBAT_DIE_SIDES, MAX_HIT_POINTS } = defines_1.defines;
/** What a round costs each side, and how often the defender wins it, by their strengths and what they hit with. */
const termsOf = (attacker, defender) => {
    const factor = (attacker.firepower + defender.firepower) / 2, damageBy = (theirs, ours) => Math.max(1, Math.floor((COMBAT_DAMAGE * (theirs + factor)) / (ours + factor || 1)));
    return {
        // One with no strength at all loses every round, so that there's an end to it between two of them.
        defenderOdds: attacker.strength <= 0
            ? COMBAT_DIE_SIDES
            : Math.floor((COMBAT_DIE_SIDES * defender.strength) /
                (attacker.strength + defender.strength)),
        attackerDamage: damageBy(defender.firepower, attacker.firepower),
        defenderDamage: damageBy(attacker.firepower, defender.firepower),
    };
};
exports.termsOf = termsOf;
/**
 * Fights a battle a round at a time, until one side is gone, or the attacker withdraws (as often as `withdrawal`, in
 *  percent, where it would be gone) or has hurt the defender by as much as it can (`limit`). Each of the first rounds belongs
 *  to whoever strikes first, who loses nothing by losing it.
 */
const fight = (attacker, defender, random, { limit = MAX_HIT_POINTS, terms = (0, exports.termsOf)(attacker, defender), withdrawal = 0, } = {}) => {
    const { attackerDamage, defenderDamage, defenderOdds } = terms, hurtAlready = MAX_HIT_POINTS - defender.hitPoints;
    let attackerLost = 0, defenderLost = 0;
    for (let round = 0;; round++) {
        const ended = (how) => ({
            ...terms,
            attackerLost,
            defenderLost,
            ended: how,
        });
        if (Math.floor(random() * COMBAT_DIE_SIDES) < defenderOdds) {
            if (round < attacker.firstStrikes) {
                continue;
            }
            if (attackerLost + attackerDamage >= attacker.hitPoints &&
                random() * 100 < withdrawal) {
                return ended('withdrew');
            }
            attackerLost += attackerDamage;
            if (attackerLost >= attacker.hitPoints) {
                return ended('defender');
            }
        }
        else if (round >= defender.firstStrikes) {
            if (Math.min(MAX_HIT_POINTS, hurtAlready + defenderLost + defenderDamage) >
                limit) {
                defenderLost = Math.max(defenderLost, limit - hurtAlready);
                return ended('limit');
            }
            defenderLost += defenderDamage;
            if (defenderLost >= defender.hitPoints) {
                return ended('attacker');
            }
        }
    }
};
exports.fight = fight;
/** What's left of `unit`, as a share of what it has whole. */
const soundness = (unit) => unit.hitPoints()[0] / MAX_HIT_POINTS;
exports.soundness = soundness;
/**
 * Whether `unit` can defend itself where it is: not with no strength, nor a land unit aboard a ship, nor a ship in port,
 *  which is for those ashore to hold.
 */
const canDefend = (unit) => {
    var _a, _b;
    return ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0) > 0 &&
        (unit instanceof Land_1.default
            ? unit.tile().isLand()
            : !(unit instanceof Naval_1.default) || unit.tile().isWater());
};
exports.canDefend = canDefend;
/** Whether `attacker` can do any more to `defender`: some only hurt others so far. */
const canHurt = (attacker, defender) => {
    var _a, _b;
    return defender.damage() <
        ((_b = (_a = (0, unitTable_1.unitEntry)(attacker)) === null || _a === void 0 ? void 0 : _a.combatLimit) !== null && _b !== void 0 ? _b : defines_1.defines.MAX_HIT_POINTS);
};
exports.canHurt = canHurt;
/** What `unit` attacks at, whole: nothing takes from it, as what helps or hinders it is its defender's. */
const attackOf = (unit, game) => { var _a, _b; return (0, modifiers_1.modified)((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0, (0, modifiers_1.combatBonus)(unit, game)); };
exports.attackOf = attackOf;
/** Whether nobody strikes first against `unit`. */
const isImmune = (unit, game) => {
    var _a;
    return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.firstStrikeImmune) === true ||
        (0, modifiers_1.isPromoted)(unit, 'immuneToFirstStrikes', game);
};
/** How many rounds `unit` strikes first in against `other`, at least, and how many more it may. */
const firstStrikes = (unit, other, game) => {
    var _a, _b;
    return isImmune(other, game)
        ? [0, 0]
        : [
            (0, modifiers_1.ownAndPromoted)(unit, 'firstStrikes', game),
            ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.chanceFirstStrikes) !== null && _b !== void 0 ? _b : 0) +
                (0, modifiers_1.promoted)(unit, 'chanceFirstStrikesChange', game),
        ];
};
exports.firstStrikes = firstStrikes;
/** How likely `unit` is to get away when it would be lost attacking, in percent. None does from a ship. */
const withdrawal = (unit, game) => {
    var _a, _b;
    return unit instanceof Land_1.default && unit.tile().isWater()
        ? 0
        : Math.min(defines_1.defines.MAX_WITHDRAWAL_PROBABILITY, ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.withdrawalProb) !== null && _b !== void 0 ? _b : 0) +
            (0, modifiers_1.promoted)(unit, 'withdrawalChange', game));
};
exports.withdrawal = withdrawal;
/** `unit` as a side, fighting at `strength` of its own as it is now. */
const sideOf = (unit, strength, strikes) => {
    const whole = strength / ((0, exports.soundness)(unit) || 1);
    return {
        strength,
        firepower: (strength + whole) / 2,
        hitPoints: unit.hitPoints()[0],
        firstStrikes: strikes,
    };
};
exports.sideOf = sideOf;
//# sourceMappingURL=battle.js.map