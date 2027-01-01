"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const garrison_1 = require("./Rules/Unit/garrison");
const idle_1 = require("./Rules/City/idle");
const yield_1 = require("./Rules/City/yield");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => game.rules.register(...(0, idle_1.getRules)(), ...(0, yield_1.getRules)(game), ...(0, turn_start_1.getRules)(game), ...(0, garrison_1.getRules)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map