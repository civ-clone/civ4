"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assaultOdds = exports.inOrder = exports.isSiegeEngine = void 0;
// How an assault on a city would go, soldier after soldier: what each of them wears down helps the next, which no one's
//  chance by itself can tell. Fought out with the rules battles are fought by, and dice of its own.
const battle_1 = require("../../unit/lib/battle");
const odds_1 = require("./odds");
const defence_1 = require("../../culture/lib/defence");
const defines_1 = require("../../tables/defines");
const modifiers_1 = require("../../unit/lib/modifiers");
const strikeAround_1 = require("../../unit/lib/strikeAround");
const strength_1 = require("@civ-clone/core-unit/strength");
const capture_1 = require("../../unit/lib/capture");
const unitTable_1 = require("../../unit/unitTable");
const { MAX_HIT_POINTS } = defines_1.defines;
/** How many times it's fought out. */
const TIMES = 200;
/** Whether `unit` is there to wear down all who hold a city, whatever becomes of it. */
const isSiegeEngine = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatType) === 'Siege'; };
exports.isSiegeEngine = isSiegeEngine;
/** Dice that fall the same way each time, so that looking ahead takes none of the game's luck. */
const dice = () => {
    let last = 20011;
    return () => (last = (last * 48271) % 2147483647) / 2147483647;
};
/** `defence`, of a unit that's `base` by itself, with `percent` less added to it. */
const without = (defence, base, percent) => percent <= 0 || base <= 0
    ? defence
    : (0, modifiers_1.modified)(base, (defence >= base
        ? (100 * defence) / base - 100
        : 100 - (100 * base) / defence) - percent);
/** In the order they go: those who wear down everybody there, and then whoever is likeliest to win. */
const inOrder = (soldiers, others, game) => soldiers
    .map((unit) => ({
    unit,
    chance: (0, odds_1.chanceAgainst)(unit, others, game),
    isFirst: (0, exports.isSiegeEngine)(unit),
}))
    .sort((a, b) => Number(b.isFirst) - Number(a.isFirst) || b.chance - a.chance);
exports.inOrder = inOrder;
/**
 * How likely `soldiers`, one after another, are to be rid of all `others` who hold `city`, with somebody left to take it.
 *  `worn` is what part of the city's own defences will have been brought down by then.
 */
const assaultOdds = (soldiers, others, city, worn, game) => {
    if (others.length === 0) {
        return soldiers.some(capture_1.takesCities) ? 1 : 0;
    }
    // Whom each would meet, unhurt: what's left of anybody is counted as it goes.
    const army = (0, exports.inOrder)(soldiers, others, game).map(({ unit }) => {
        var _a, _b, _c, _d;
        return ({
            unit,
            away: (0, battle_1.withdrawal)(unit, game),
            limit: (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatLimit) !== null && _b !== void 0 ? _b : MAX_HIT_POINTS,
            most: ((_c = (0, unitTable_1.unitEntry)(unit)) === null || _c === void 0 ? void 0 : _c.collateralDamage)
                ? (_d = (0, unitTable_1.unitEntry)(unit).collateralDamageMaxUnits) !== null && _d !== void 0 ? _d : 0
                : 0,
            takes: (0, capture_1.takesCities)(unit),
            foes: others.map((other) => {
                var _a, _b;
                const [attack, defence] = (0, strength_1.default)(unit, other, game.rules), [sure, chance] = (0, battle_1.firstStrikes)(unit, other, game), [theirSure, theirChance] = (0, battle_1.firstStrikes)(other, unit, game), entry = (0, unitTable_1.unitEntry)(other);
                return {
                    attacker: (0, battle_1.sideOf)(unit, attack.value(), 0),
                    defence: without((defence.value() * MAX_HIT_POINTS) / other.hitPoints()[0], (_a = entry === null || entry === void 0 ? void 0 : entry.combat) !== null && _a !== void 0 ? _a : 0, (entry === null || entry === void 0 ? void 0 : entry.noDefensiveBonus)
                        ? 0
                        : worn *
                            (0, defence_1.cityDefence)(city, !((_b = (0, unitTable_1.unitEntry)(unit)) === null || _b === void 0 ? void 0 : _b.ignoreBuildingDefense), game)),
                    shell: (0, strikeAround_1.shellOn)(unit, other, game),
                    strikes: [sure, chance, theirSure, theirChance],
                };
            }),
        });
    }), random = dice(), some = ([sure, chance]) => sure + Math.floor(random() * (chance + 1));
    const isTaken = () => {
        const left = others.map((other) => other.hitPoints()[0]);
        let takers = army.filter(({ takes }) => takes).length;
        for (const { away, foes, limit, most, takes } of army) {
            const at = left.reduce((best, health, index) => health > 0 &&
                (best < 0 ||
                    foes[index].defence * health > foes[best].defence * left[best])
                ? index
                : best, -1);
            if (at < 0) {
                break;
            }
            const { attacker, defence, strikes } = foes[at], health = left[at], defender = {
                strength: (defence * health) / MAX_HIT_POINTS,
                firepower: (defence * (1 + health / MAX_HIT_POINTS)) / 2,
                hitPoints: health,
                firstStrikes: some([strikes[2], strikes[3]]),
            }, { defenderLost, ended } = (0, battle_1.fight)({ ...attacker, firstStrikes: some([strikes[0], strikes[1]]) }, defender, random, { limit, withdrawal: away });
            left[at] = ended === 'attacker' ? 0 : health - defenderLost;
            if (ended === 'defender' && takes) {
                takers--;
            }
            // The soundest of the rest are the likeliest to be hit, and none is finished off.
            left
                .map((_, index) => index)
                .filter((index) => index !== at && left[index] > 0)
                .sort((a, b) => left[b] - left[a])
                .slice(0, most)
                .forEach((index) => {
                const { shell } = foes[index];
                if (shell !== null) {
                    left[index] = Math.min(left[index], Math.max(MAX_HIT_POINTS - shell.most, left[index] - shell.damage));
                }
            });
        }
        return takers > 0 && left.every((health) => health <= 0);
    };
    let taken = 0;
    for (let time = 0; time < TIMES; time++) {
        taken += isTaken() ? 1 : 0;
    }
    return taken / TIMES;
};
exports.assaultOdds = assaultOdds;
//# sourceMappingURL=assault.js.map