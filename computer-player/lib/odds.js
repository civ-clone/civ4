"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chanceAgainst = exports.oddsOf = exports.winning = void 0;
const battle_1 = require("../../unit/lib/battle");
const defines_1 = require("../../tables/defines");
const strength_1 = require("@civ-clone/core-unit/strength");
/**
 * How likely `attacker` is to win or get away, if it takes `hitsToWin` rounds won to beat `defender` and
 *  `hitsToLose` lost to be beaten, each round won `chance` of the time.
 */
const winning = (chance, hitsToWin, hitsToLose) => {
    // All the ways to win the last of them having lost so many on the way.
    let odds = 0, way = chance ** hitsToWin;
    for (let lost = 0; lost < hitsToLose; lost++) {
        odds += way;
        way *= ((hitsToWin + lost) * (1 - chance)) / (lost + 1);
    }
    return odds;
};
exports.winning = winning;
/** `winning`, where one that strikes first takes part of a round fewer: part of the way from the one to the other. */
const winningAbout = (chance, hitsToWin, hitsToLose) => {
    const [win, lose] = [Math.floor(hitsToWin), Math.floor(hitsToLose)], at = (0, exports.winning)(chance, win, lose), part = hitsToWin - win + (hitsToLose - lose);
    return part === 0
        ? at
        : at +
            ((0, exports.winning)(chance, Math.ceil(hitsToWin), Math.ceil(hitsToLose)) - at) *
                part;
};
/** How likely `attacker` is to beat `defender`, at `attack` against `defence`, or to get away from it. */
const oddsOf = (attacker, defender, attack, defence, game) => {
    if (attack <= 0) {
        return 0;
    }
    const strikes = (unit, other) => {
        const [sure, chance] = (0, battle_1.firstStrikes)(unit, other, game);
        return sure + chance / 2;
    }, attackerSide = (0, battle_1.sideOf)(attacker, attack, strikes(attacker, defender)), defenderSide = (0, battle_1.sideOf)(defender, defence, strikes(defender, attacker)), { attackerDamage, defenderDamage, defenderOdds } = (0, battle_1.termsOf)(attackerSide, defenderSide), chance = 1 - defenderOdds / defines_1.defines.COMBAT_DIE_SIDES, 
    // A round struck first in is one that can be won and not lost, which comes to so many hits fewer for the other side.
    free = attackerSide.firstStrikes - defenderSide.firstStrikes, hits = (hitPoints, damage, struck) => Math.max(1, Math.ceil(hitPoints / damage) - struck), odds = winningAbout(chance, hits(defenderSide.hitPoints, defenderDamage, Math.max(0, free) * chance), hits(attackerSide.hitPoints, attackerDamage, Math.max(0, -free) * (1 - chance)));
    return odds + (1 - odds) * ((0, battle_1.withdrawal)(attacker, game) / 100);
};
exports.oddsOf = oddsOf;
/** How likely `unit` is to beat whoever of `others` is hardest for it to. */
const chanceAgainst = (unit, others, game) => Math.min(1, ...others.map((other) => {
    const [attack, defence] = (0, strength_1.default)(unit, other, game.rules);
    return (0, exports.oddsOf)(unit, other, attack.value(), defence.value(), game);
}));
exports.chanceAgainst = chanceAgainst;
exports.default = exports.oddsOf;
//# sourceMappingURL=odds.js.map