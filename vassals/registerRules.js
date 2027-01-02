"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Vassalage_1 = require("./Vassalage");
const turn_start_1 = require("./Rules/Player/turn-start");
const war_1 = require("./Rules/Player/war");
/** One civilization serving another: having given in to them, or for their protection. */
const register = (game) => {
    // So that a saved game knows it.
    game.classes.register(Vassalage_1.default);
    game.rules.register(...(0, turn_start_1.default)(game), ...(0, war_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map