"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const PlayerActions_1 = require("./PlayerActions");
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Unit/action");
const UnitImprovements_1 = require("@civ-clone/library-unit/UnitImprovements");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Stowed_1 = require("@civ-clone/core-unit-transport/Rules/Stowed");
const aftermath_1 = require("./Rules/Unit/aftermath");
const canEnter_1 = require("./Rules/Unit/canEnter");
const canStow_1 = require("./Rules/Unit/canStow");
const combat_1 = require("./Rules/Unit/combat");
const defeated_1 = require("./Rules/Unit/defeated");
const healing_1 = require("./Rules/Unit/healing");
const ownWork_1 = require("@civ-clone/base-unit-orders/ownWork");
const lifecycleRules_1 = require("@civ-clone/base-unit-lifecycle/lib/lifecycleRules");
const mayBePillaged_1 = require("@civ-clone/base-unit-action-pillage/lib/mayBePillaged");
const mayEnterLand_1 = require("@civ-clone/base-diplomacy/lib/mayEnterLand");
const moved_1 = require("./Rules/Unit/moved");
const movementCost_1 = require("./Rules/Unit/movementCost");
const territory_1 = require("./lib/territory");
const pillageTarget_1 = require("@civ-clone/base-unit-action-pillage/lib/pillageTarget");
const improvementTable_1 = require("../improvements/improvementTable");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const sharedWork_1 = require("./Rules/Unit/sharedWork");
const stillness_1 = require("./Rules/Unit/stillness");
const strength_1 = require("./Rules/Unit/strength");
const traits_1 = require("./Rules/Unit/traits");
const yield_1 = require("./Rules/Unit/yield");
const winsOverBarbarians_1 = require("./Rules/Unit/winsOverBarbarians");
const register = (game) => {
    (0, ownWork_1.knowWork)(game);
    const lifecycle = (0, lifecycleRules_1.default)('civ4-unit', {
        cityRegistry: game.cities,
        engine: game.engine,
        randomNumberGenerator: game.rng,
        ruleRegistry: game.rules,
        transportRegistry: game.transports,
        turn: game.turn,
        unitImprovementRegistry: game.unitImprovements,
        unitLossRegistry: game.unitLosses,
        unitRegistry: game.units,
    }, {
        ActiveUnit: PlayerActions_1.ActiveUnit,
        InactiveUnit: PlayerActions_1.InactiveUnit,
        removedOnActivate: [UnitImprovements_1.Fortified],
        // What each ship carries is the table's to say (`canStow`).
        stowable: [],
        partnerOf: (unit, tile) => {
            const partner = (0, territory_1.partnerOn)(unit, tile, game);
            return partner !== null &&
                (0, mayEnterLand_1.default)({ ruleRegistry: game.rules }, unit, tile, partner)
                ? null
                : partner;
        },
        // The last of its moves takes a unit anywhere, whatever it costs.
        shortStep: {
            succeeds: (unit, remaining) => remaining > 0,
            expectedCost: (movement, cost) => Math.min(cost, movement),
            chance: () => 1,
        },
    });
    game.rules.register(
    // First, so that no rule below can be asked about a unit before its traits are declared.
    ...(0, traits_1.default)(), ...(0, action_1.default)(game), ...lifecycle.activate, ...(0, canEnter_1.default)(game), ...(0, canStow_1.default)(), ...(0, combat_1.default)(game), ...lifecycle.created, ...(0, defeated_1.default)(game), ...lifecycle.destroyed, ...lifecycle.expectedMovementCost, ...lifecycle.shortStepChance, ...lifecycle.halted, ...lifecycle.impassable, ...lifecycle.lostAtSea, ...(0, healing_1.default)(game), ...(0, moved_1.default)(game), ...(0, movementCost_1.default)(game), ...(0, sharedWork_1.default)(game), ...(0, aftermath_1.default)(game), ...lifecycle.playerAction, (0, pillageTarget_1.pillageTarget)('civ4-unit', (0, mayBePillaged_1.default)(game.rules, action_1.pillageable), 
    // What's been made of the tile goes before its road.
    improvementTable_1.improvementTable.map(({ improvement }) => improvement)), ...(0, stillness_1.default)(game), 
    // Boarding leaves a unit the rest of its moves, to land with if the ship gets there.
    new Stowed_1.default('civ4-unit:unit/stowed/sleep', new Effect_1.default(sleepAboard_1.restow)), ...(0, strength_1.default)(game), ...lifecycle.transferred, ...(0, yield_1.default)(game), ...lifecycle.unsupported, ...lifecycle.validateMove, ...(0, winsOverBarbarians_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map