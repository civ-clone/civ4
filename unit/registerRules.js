"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const MovedThisTurn_1 = require("@civ-clone/base-unit-healing/lib/MovedThisTurn");
const build_1 = require("./Rules/City/build");
const build_cost_1 = require("./Rules/City/build-cost");
const deriveBuildRules_1 = require("@civ-clone/base-city-lifecycle/lib/deriveBuildRules");
const upgrade_1 = require("./Rules/Unit/upgrade");
const resourceTable_1 = require("../resources/resourceTable");
const upgradedRules_1 = require("@civ-clone/base-unit-upgrade/lib/upgradedRules");
const Requirements_1 = require("./Requirements");
const resources_1 = require("../network/lib/resources");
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
const moved_1 = require("./Rules/Unit/moved");
const movementCost_1 = require("./Rules/Unit/movementCost");
const territory_1 = require("./lib/territory");
const pillageTarget_1 = require("@civ-clone/base-unit-action-pillage/lib/pillageTarget");
const improvementTable_1 = require("../improvements/improvementTable");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const seen_1 = require("./Rules/Unit/seen");
const jobs_1 = require("./Rules/Player/jobs");
const under_way_1 = require("./Rules/Player/under-way");
const jobs_2 = require("./Rules/Unit/jobs");
const sharedWork_1 = require("./Rules/Unit/sharedWork");
const stillness_1 = require("./Rules/Unit/stillness");
const strength_1 = require("./Rules/Unit/strength");
const traits_1 = require("./Rules/Unit/traits");
const yield_1 = require("./Rules/Unit/yield");
const winsOverBarbarians_1 = require("./Rules/Unit/winsOverBarbarians");
const unitTable_1 = require("./unitTable");
const register = (game) => {
    // So that a saved game knows those no city trains, as beasts and the great, and the mark of one that's moved.
    game.classes.register(...unitTable_1.unitTable.map(({ unit }) => unit), 
    // What a unit may have on it as the game's saved.
    UnitImprovements_1.Fortified, MovedThisTurn_1.default);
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
        // A ship takes everybody aboard with it, in port too.
        losesCargo: () => true,
        partnerOf: (unit, tile) => (0, territory_1.landPartnerOn)(unit, tile, game),
        // The last of its moves takes a unit anywhere, whatever it costs.
        shortStep: {
            succeeds: (unit, remaining) => remaining > 0,
            expectedCost: (movement, cost) => Math.min(cost, movement),
            chance: () => 1,
        },
    });
    game.requirements.add((0, deriveBuildRules_1.deriveBuildRules)((0, deriveBuildRules_1.cityHas)(game, (city, Resource) => {
        var _a, _b;
        return (0, resources_1.resourcesOf)(city, game).has((_b = (_a = resourceTable_1.resourceTable.find(({ resource }) => resource === Resource)) === null || _a === void 0 ? void 0 : _a.entry.key) !== null && _b !== void 0 ? _b : '');
    }), { barbariansToo: true }), ...Requirements_1.trainingRequirements, ...Requirements_1.replacedBy);
    game.rules.register(
    // First, so that no rule below can be asked about a unit before its traits are declared.
    ...(0, traits_1.default)(), ...(0, action_1.default)(game), ...lifecycle.activate, ...(0, canEnter_1.default)(game), ...(0, canStow_1.default)(), ...(0, build_1.getRules)(game), ...(0, build_cost_1.getRules)(game), ...(0, combat_1.default)(game), ...lifecycle.created, ...(0, defeated_1.default)(game), ...lifecycle.destroyed, ...lifecycle.expectedMovementCost, ...lifecycle.shortStepChance, ...lifecycle.halted, ...lifecycle.impassable, ...lifecycle.lostAtSea, ...(0, healing_1.default)(game), ...(0, seen_1.default)(game), ...(0, jobs_1.default)(game), ...(0, under_way_1.default)(game), ...(0, jobs_2.default)(game), ...(0, moved_1.default)(game), ...(0, movementCost_1.default)(game), ...(0, sharedWork_1.default)(game), ...(0, aftermath_1.default)(game), ...lifecycle.playerAction, (0, pillageTarget_1.pillageTarget)('civ4-unit', (0, mayBePillaged_1.default)(game.rules, action_1.pillageable), 
    // What's been made of the tile goes before its road.
    improvementTable_1.improvementTable.map(({ improvement }) => improvement)), ...(0, stillness_1.default)(game), 
    // Boarding leaves a unit the rest of its moves, to land with if the ship gets there.
    new Stowed_1.default('civ4-unit:unit/stowed/sleep', new Effect_1.default(sleepAboard_1.restow)), ...(0, strength_1.default)(game), ...lifecycle.transferred, ...(0, yield_1.default)(game), ...(0, upgrade_1.getRules)(game), ...lifecycle.unsupported, ...lifecycle.validateMove, ...(0, winsOverBarbarians_1.default)(game));
    // Without which no client hears of an upgrade.
    (0, upgradedRules_1.registerUpgradedEmit)(game.rules, game.engine);
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map