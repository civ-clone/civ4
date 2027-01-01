"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const deriveBuildRules_1 = require("@civ-clone/base-city-lifecycle/lib/deriveBuildRules");
const lifecycleRules_1 = require("@civ-clone/base-wonder/lib/lifecycleRules");
const Buildings_1 = require("./Buildings");
const Yields_1 = require("../world/Yields");
const Requirements_1 = require("./Requirements");
const build_1 = require("./Rules/City/build");
const build_cost_1 = require("./Rules/City/build-cost");
const captured_1 = require("./Rules/City/captured");
const created_1 = require("./Rules/City/created");
const created_2 = require("@civ-clone/base-city-improvement-rules/lib/created");
const city_1 = require("@civ-clone/base-city-improvement-rules/lib/city");
const capital_1 = require("./lib/capital");
const AREA = 'civ4-buildings';
const register = (game) => {
    const capital = { Capital: Buildings_1.Palace, idPrefix: AREA }, registries = {
        cityImprovementRegistry: game.cityImprovements,
        engine: game.engine,
    };
    game.rules.register(...(0, build_1.default)(game), ...(0, build_cost_1.default)(game));
    game.requirements.add((0, deriveBuildRules_1.deriveBuildRules)((0, deriveBuildRules_1.cityHas)(game, () => false)), ...Requirements_1.buildRequirements);
    game.rules.register(...(0, captured_1.default)(game), ...(0, capitalChanged_1.capitalDestroyedRules)(registries, capital), ...(0, capitalChanged_1.capitalLostRules)(registries, capital), ...(0, created_1.default)(game), ...(0, created_2.createdRules)(registries, capital), (0, city_1.destroyedWithCityRule)(registries, `${AREA}:city/destroyed/buildings`), ...(0, lifecycleRules_1.wonderBuiltRules)(game.cityBuilds, game.wonders, game.engine), ...(0, lifecycleRules_1.wonderDestroyedRules)(game.wonders), ...(0, lifecycleRules_1.dropBuiltWonderRules)(AREA, Yields_1.Production, game.cityBuilds, game.wonders, game.cityImprovements));
    // No longer anywhere: only with its city, as nobody can sell or wreck one.
    game.engine.on('palace:changed', (player, from, to) => {
        if (to === null) {
            (0, capital_1.default)(player, game);
        }
    });
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map