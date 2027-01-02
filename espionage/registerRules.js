"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const CitySabotage_1 = require("./CitySabotage");
const Dossier_1 = require("./Dossier");
const SpyNetwork_1 = require("./SpyNetwork");
const action_1 = require("./Rules/Unit/action");
const action_2 = require("./Rules/Player/action");
const destroyed_1 = require("./Rules/City/destroyed");
const process_yield_1 = require("./Rules/City/process-yield");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    // So that a saved game knows them.
    game.classes.register(CitySabotage_1.default, Dossier_1.default, SpyNetwork_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, destroyed_1.default)(game), ...(0, action_2.default)(game), ...(0, process_yield_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map