"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const FoundedCorporation_1 = require("./FoundedCorporation");
const action_1 = require("./Rules/Unit/action");
const yield_1 = require("./Rules/City/yield");
const created_1 = require("./Rules/CityImprovement/created");
const destroyed_1 = require("./Rules/City/destroyed");
const register = (game) => {
    // So that a saved game knows it.
    game.classes.register(FoundedCorporation_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, yield_1.default)(game), ...(0, created_1.default)(game), ...(0, destroyed_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map