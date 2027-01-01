"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const water_1 = require("./Rules/City/water");
const terrain_changed_1 = require("./Rules/Tile/terrain-changed");
const waterChanged_1 = require("./lib/waterChanged");
const core_game_1 = require("@civ-clone/core-game");
const Requirements_1 = require("./Requirements");
const Growth_1 = require("./Growth");
const built_1 = require("./Rules/TileImprovement/built");
const cleared_1 = require("./Rules/Tile/cleared");
const end_1 = require("./Rules/Turn/end");
const complete_1 = require("./Rules/Research/complete");
const available_1 = require("./Rules/TileImprovement/available");
const removed_1 = require("./Rules/TileImprovement/removed");
const pillaged_by_1 = require("./Rules/Unit/pillaged-by");
const yield_1 = require("./Rules/Tile/yield");
const register = (game) => {
    // So that a saved game knows it.
    game.classes.register(Growth_1.default);
    // Where each can go, from the entries in `Requirements`.
    game.requirements.add((0, available_1.default)(game), ...Requirements_1.default);
    // Who holds a farm says whether it carries water.
    game.engine.on('territory:changed', (tile) => (0, waterChanged_1.waterChanged)(game, tile));
    game.rules.register(...(0, built_1.default)(game), ...(0, water_1.getRules)(game), ...(0, cleared_1.default)(game), ...(0, complete_1.default)(game), ...(0, pillaged_by_1.default)(game), ...(0, removed_1.default)(game), ...(0, terrain_changed_1.getRules)(game), ...(0, yield_1.default)(game), ...(0, end_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map