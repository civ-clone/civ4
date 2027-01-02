"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Requirements_1 = require("./Requirements");
const deriveBuildRules_1 = require("@civ-clone/base-city-lifecycle/lib/deriveBuildRules");
const arrival_1 = require("./Rules/Turn/arrival");
const build_1 = require("./Rules/City/build");
const build_cost_1 = require("./Rules/City/build-cost");
const building_complete_1 = require("./Rules/City/building-complete");
const lost_1 = require("./Rules/City/lost");
const projectTable_1 = require("./projectTable");
const complete_1 = require("./Rules/Research/complete");
const turn_start_1 = require("./Rules/Player/turn-start");
const shipRules_1 = require("@civ-clone/base-spaceship/lib/shipRules");
const computer_1 = require("./Rules/Spaceship/computer");
const flight_1 = require("./Rules/Spaceship/flight");
const AREA = 'civ4-projects';
const register = (game) => {
    // What no city is asked to carry out can still have been, in a saved game.
    game.classes.register(...projectTable_1.projectTable.map(({ item }) => item));
    game.requirements.add((0, deriveBuildRules_1.deriveBuildRules)((0, deriveBuildRules_1.cityHas)(game, () => false)), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    game.rules.register(...(0, build_1.default)(game), ...(0, build_cost_1.default)(game), ...(0, building_complete_1.default)(game), ...(0, lost_1.default)(game), ...(0, complete_1.default)(game), ...(0, turn_start_1.default)(game), ...(0, computer_1.default)(game), ...(0, flight_1.default)(game), 
    // Before the ship's own rules have it arrive.
    ...(0, arrival_1.default)(game), ...(0, shipRules_1.shipRules)(AREA, game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map