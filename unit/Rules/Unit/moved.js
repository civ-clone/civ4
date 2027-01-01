"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.SPENT = void 0;
const Actions_1 = require("../../Actions");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const movedRules_1 = require("@civ-clone/base-unit-lifecycle/lib/movedRules");
/** Fewer moves than this are none: the least a step costs is a tenth of one, by rail. */
exports.SPENT = 0.05;
/** What follows from a move, as in any of the games. */
const getRules = (game) => (0, movedRules_1.default)('civ4-unit', {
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
    spent: exports.SPENT,
    // One woken aboard sleeps again as the ship sails on, so it isn't asked for orders until it's picked out again.
    carried: (cargo) => {
        if ((0, sleepAboard_1.isLandUnitAtSea)(cargo) &&
            game.transports.hasUnit(cargo) &&
            !(cargo.busy() instanceof Stowed_1.default)) {
            (0, sleepAboard_1.restow)(cargo);
        }
    },
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map