"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const cost_1 = require("./Rules/City/cost");
const yield_1 = require("./Rules/City/yield");
const register = (game) => game.rules.register(...(0, cost_1.getRules)(), ...(0, yield_1.getRules)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map