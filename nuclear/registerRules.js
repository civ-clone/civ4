"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Unit/action");
const build_1 = require("./Rules/City/build");
const detonated_1 = require("./Rules/Unit/detonated");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => game.rules.register(...(0, action_1.default)(game), ...(0, build_1.default)(game), ...(0, detonated_1.default)(game), ...(0, turn_start_1.default)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map