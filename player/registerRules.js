"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const isOut_1 = require("./lib/isOut");
const playerRules_1 = require("@civ-clone/base-player/lib/playerRules");
const spawn_1 = require("./Rules/Player/spawn");
const worldRules_1 = require("@civ-clone/base-player/lib/worldRules");
const register = (game) => game.rules.register(...(0, playerRules_1.default)('civ4-player', game, {
    isOut: (player, leaving) => (0, isOut_1.isOut)(player, leaving, game),
}), ...(0, spawn_1.default)(game), ...(0, worldRules_1.default)('civ4-player', game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map