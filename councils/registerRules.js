"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const registerRules_1 = require("@civ-clone/base-council/registerRules");
const created_1 = require("./Rules/CityImprovement/created");
const end_1 = require("./Rules/Turn/end");
const turn_start_1 = require("./Rules/Player/turn-start");
const yield_1 = require("./Rules/City/yield");
const register = (game) => {
    (0, registerRules_1.register)(game);
    game.rules.register(...(0, created_1.getRules)(game), ...(0, end_1.getRules)(game), ...(0, turn_start_1.getRules)(game), ...(0, yield_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map