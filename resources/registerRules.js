"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const shaped_1 = require("./Rules/World/shaped");
const register = (game) => game.rules.register(...(0, shaped_1.default)(game.terrainFeatures, game.rng));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map