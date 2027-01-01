"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const added_1 = require("./Rules/Player/added");
const income_1 = require("./Rules/Treasury/income");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => game.rules.register(...(0, added_1.default)(game), ...(0, income_1.getRules)(game), ...(0, turn_start_1.default)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map