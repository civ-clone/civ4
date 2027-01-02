"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Chronicle_1 = require("./Chronicle");
const Fortune_1 = require("./Fortune");
const Happening_1 = require("./Happening");
const lost_1 = require("./Rules/City/lost");
const yield_1 = require("./Rules/Tile/yield");
const turn_start_1 = require("./Rules/Player/turn-start");
/** What befalls people, now and then, and what they do about it. */
const register = (game) => {
    // So that a saved game knows each.
    game.classes.register(Chronicle_1.default, Fortune_1.default, Happening_1.default);
    game.rules.register(...(0, lost_1.default)(game), ...(0, yield_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map