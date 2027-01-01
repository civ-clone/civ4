"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("@civ-clone/core-unit/Yields");
const battle_1 = require("../../lib/battle");
const CombatResolver_1 = require("@civ-clone/core-unit/Rules/CombatResolver");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const defines_1 = require("../../../tables/defines");
const barbarians_1 = require("../../lib/barbarians");
const level_1 = require("../../../difficulty/level");
const strikeAround_1 = require("../../lib/strikeAround");
const unitTable_1 = require("../../unitTable");
const winsOverBarbarians_1 = require("../../lib/winsOverBarbarians");
/** The most often barbarians win a round against a player who hasn't yet won the battles the level makes easy. */
const EASY_ODDS = 0.1;
/** Battles fought a round at a time, each unit with a hundred hit points. */
const getRules = (game) => {
    // How often the defender wins a round, where one side is barbarians and the other is still to be let off lightly.
    const letOff = (attacker, defender, odds) => {
        const sheltered = (unit, other) => {
            var _a;
            return (0, barbarians_1.isBarbarianUnit)(other) &&
                !(0, barbarians_1.isBarbarianUnit)(unit) &&
                (0, winsOverBarbarians_1.winsOverBarbarians)(unit.player(), game) <
                    ((_a = (0, level_1.levelOf)(unit.player(), game.difficulty, game.clients)
                        .freeWinsVsBarbs) !== null && _a !== void 0 ? _a : 0);
        }, most = defines_1.defines.COMBAT_DIE_SIDES * EASY_ODDS;
        // There's no luck to be had with no strength at all.
        if (odds <= 0 || odds >= defines_1.defines.COMBAT_DIE_SIDES) {
            return odds;
        }
        return sheltered(attacker, defender)
            ? Math.min(odds, most)
            : sheltered(defender, attacker)
                ? Math.max(odds, defines_1.defines.COMBAT_DIE_SIDES - most)
                : odds;
    };
    return [
        new Yield_1.Yield('civ4-unit:unit/yield/hit-points', new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_1.HitPoints), new Effect_1.default((unit, unitYield) => unitYield.set(defines_1.defines.MAX_HIT_POINTS))),
        new CombatResolver_1.default('civ4-unit:unit/combat-resolver/rounds', new Effect_1.default(
        // The moves an attacker has left make no difference to how it fights.
        (attacker, defender, attack, defence, power, random) => {
            var _a;
            const strikes = (unit, other) => {
                const [sure, chance] = (0, battle_1.firstStrikes)(unit, other, game);
                return sure + Math.floor(random() * (chance + 1));
            }, sides = [
                (0, battle_1.sideOf)(attacker, attack.value(), strikes(attacker, defender)),
                (0, battle_1.sideOf)(defender, defence.value(), strikes(defender, attacker)),
            ], terms = (0, battle_1.termsOf)(...sides), outcome = (0, battle_1.fight)(...sides, random, {
                limit: (_a = (0, unitTable_1.unitEntry)(attacker)) === null || _a === void 0 ? void 0 : _a.combatLimit,
                terms: {
                    ...terms,
                    defenderOdds: letOff(attacker, defender, terms.defenderOdds),
                },
                withdrawal: (0, battle_1.withdrawal)(attacker, game),
            }), attackerWon = outcome.ended === 'attacker';
            (0, strikeAround_1.strikeAround)(attacker, defender, outcome, random, game);
            return {
                winner: attackerWon ? attacker : defender,
                loser: attackerWon ? defender : attacker,
                attackerDamage: outcome.attackerLost,
                defenderDamage: outcome.defenderLost,
                attack: attack.value(),
                defence: defence.value(),
                ...(outcome.ended === 'withdrew' || outcome.ended === 'limit'
                    ? { retreat: attacker.tile() }
                    : {}),
            };
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=combat.js.map