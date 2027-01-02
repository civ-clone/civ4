"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.strikeAround = exports.collateralDamage = exports.shellOn = void 0;
const modifiers_1 = require("./modifiers");
const battle_1 = require("./battle");
const enemies_1 = require("../../diplomacy/lib/enemies");
const defines_1 = require("../../tables/defines");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const fort_1 = require("../../improvements/lib/fort");
const unitTable_1 = require("../unitTable");
/**
 * What `attacker`'s shot does to one of the units around its target: the damage it adds, and the most it takes them to.
 *  Null for one that its kind can't hurt so.
 */
const shellOn = (attacker, target, game) => {
    var _a, _b, _c, _d, _e, _f;
    const entry = (0, unitTable_1.unitEntry)(attacker), theirs = (0, unitTable_1.unitEntry)(target), strength = Math.floor((((_a = entry === null || entry === void 0 ? void 0 : entry.combat) !== null && _a !== void 0 ? _a : 0) * ((_b = entry === null || entry === void 0 ? void 0 : entry.collateralDamage) !== null && _b !== void 0 ? _b : 0)) / 100), limit = (_c = entry === null || entry === void 0 ? void 0 : entry.collateralDamageLimit) !== null && _c !== void 0 ? _c : 0, their = (_d = theirs === null || theirs === void 0 ? void 0 : theirs.combat) !== null && _d !== void 0 ? _d : 0;
    if (strength === 0 ||
        ((_e = theirs === null || theirs === void 0 ? void 0 : theirs.unitCombatCollateralImmunes) === null || _e === void 0 ? void 0 : _e[(_f = entry === null || entry === void 0 ? void 0 : entry.combatType) !== null && _f !== void 0 ? _f : ''])) {
        return null;
    }
    const factor = Math.floor((strength + their + 1) / 2), ratio = (strength + factor) / (their + factor);
    return {
        damage: Math.floor((Math.floor(defines_1.defines.COLLATERAL_COMBAT_DAMAGE * ratio) *
            (100 + (0, modifiers_1.promoted)(attacker, 'collateralDamageChange', game)) *
            Math.max(0, 100 - (0, modifiers_1.promoted)(target, 'collateralDamageProtection', game))) /
            10000),
        most: Math.min(limit, Math.floor(limit * ratio)),
    };
};
exports.shellOn = shellOn;
/** How much damage `attacker`'s shot takes the units around its target to: one that starts further gone is left as it is. */
const collateralDamage = (attacker, target, game) => {
    const shell = (0, exports.shellOn)(attacker, target, game);
    return shell === null
        ? target.damage()
        : Math.max(target.damage(), Math.min(target.damage() + shell.damage, shell.most));
};
exports.collateralDamage = collateralDamage;
/**
 * What a battle does to the others with `defender`, on its tile: shells fall among them, whoever wins, and horsemen who
 *  win or get away ride down the guns. Shells never finish one of them off, but horsemen may.
 */
const strikeAround = (attacker, defender, outcome, random, game) => {
    var _a, _b;
    const entry = (0, unitTable_1.unitEntry)(attacker), others = game.units
        .getByTile(defender.tile())
        .filter((unit) => unit !== defender &&
        (0, enemies_1.areEnemies)(attacker.player(), unit.player(), game) &&
        (0, battle_1.canDefend)(unit) &&
        (0, seen_1.isSeenBy)(unit, attacker.player(), game.rules)), most = (_a = entry === null || entry === void 0 ? void 0 : entry.collateralDamageMaxUnits) !== null && _a !== void 0 ? _a : 0, hurt = (unit, damage) => {
        if (damage >= unit.hitPoints()[1]) {
            unit.destroy(attacker.player());
        }
        else if (damage > unit.damage()) {
            unit.setDamage(damage);
        }
    };
    if (((_b = entry === null || entry === void 0 ? void 0 : entry.collateralDamage) !== null && _b !== void 0 ? _b : 0) > 0) {
        others
            // The soundest are the likeliest to be hit.
            .map((unit) => [
            unit,
            (random() + Number.EPSILON) * unit.hitPoints()[0],
        ])
            .sort(([, a], [, b]) => b - a)
            .slice(0, most)
            .forEach(([unit]) => hurt(unit, (0, exports.collateralDamage)(attacker, unit, game)));
    }
    if ((outcome.ended !== 'attacker' && outcome.ended !== 'withdrew') ||
        (0, fort_1.isCityTo)(defender.tile(), defender.player(), game)) {
        return;
    }
    const odds = (outcome.defenderOdds * (100 - (0, battle_1.withdrawal)(attacker, game))) / 100, flanked = others.flatMap((unit) => {
        var _a, _b, _c, _d, _e;
        const percent = (_d = (_a = entry === null || entry === void 0 ? void 0 : entry.flankingStrikes) === null || _a === void 0 ? void 0 : _a[(_c = (_b = (0, unitTable_1.unitEntry)(unit)) === null || _b === void 0 ? void 0 : _b.class) !== null && _c !== void 0 ? _c : '']) !== null && _d !== void 0 ? _d : 0;
        if (percent <= 0 ||
            Math.floor(random() * defines_1.defines.COMBAT_DIE_SIDES) < odds) {
            return [];
        }
        return [
            [
                unit,
                Math.min(unit.damage() +
                    Math.floor((percent * outcome.defenderDamage) / 100), (_e = entry === null || entry === void 0 ? void 0 : entry.collateralDamageLimit) !== null && _e !== void 0 ? _e : 0),
            ],
        ];
    });
    for (let left = Math.min(flanked.length, most); left > 0; left--) {
        const [[unit, damage]] = flanked.splice(Math.floor(random() * flanked.length), 1);
        hurt(unit, damage);
    }
};
exports.strikeAround = strikeAround;
//# sourceMappingURL=strikeAround.js.map