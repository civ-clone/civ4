"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Actions_1 = require("../../Actions");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const moves_1 = require("../../lib/moves");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const movedRules_1 = require("@civ-clone/base-unit-lifecycle/lib/movedRules");
/** What follows from a move, as in any of the games. */
const getRules = (game) => [
    new Moved_1.default('civ4-unit:unit/moved/enough-for-a-step', new High_1.default(), new Criterion_1.default((unit) => {
        const left = unit.moves().value();
        return left >= moves_1.SPENT && left < moves_1.LEAST;
    }), new Effect_1.default((unit) => unit.moves().set(moves_1.LEAST))),
    ...(0, movedRules_1.default)('civ4-unit', {
        cityRegistry: game.cities,
        engine: game.engine,
        interactionRegistry: game.interactions,
        randomNumberGenerator: game.rng,
        ruleRegistry: game.rules,
        transportRegistry: game.transports,
        unitRegistry: game.units,
    }, {
        Move: Actions_1.Move,
        Disembark: Actions_1.Disembark,
        attacks: [Actions_1.Attack, Actions_1.SneakAttack],
        // What others think of whoever breaks a peace is for diplomacy's own rules.
        noVendetta: [Actions_1.SneakAttack, Actions_1.SneakCaptureCity, Actions_1.SneakMove],
        spent: moves_1.SPENT,
        // Nobody boards but by order: whoever is aboard isn't there to guard the city.
        collectsSleeping: false,
        // One woken aboard sleeps again as the ship sails on, so it isn't asked for orders until it's picked out again.
        carried: (cargo) => {
            if ((0, sleepAboard_1.isLandUnitAtSea)(cargo) &&
                game.transports.hasUnit(cargo) &&
                !(cargo.busy() instanceof Stowed_1.default)) {
                (0, sleepAboard_1.restow)(cargo);
            }
        },
    }),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map