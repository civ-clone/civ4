"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Requirements_1 = require("./Requirements");
const built_1 = require("./Rules/TileImprovement/built");
const complete_1 = require("./Rules/Research/complete");
const available_1 = require("./Rules/TileImprovement/available");
const removed_1 = require("./Rules/TileImprovement/removed");
const yield_1 = require("./Rules/Tile/yield");
const register = (game) => {
    // Where each can go, from the entries in `Requirements`.
    game.requirements.add((0, available_1.default)(game), ...Requirements_1.default);
    game.rules.register(...(0, built_1.default)(game), ...(0, complete_1.default)(game), ...(0, removed_1.default)(game), ...(0, yield_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map