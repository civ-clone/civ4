"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const built_1 = require("./Rules/World/built");
const pick_start_tile_1 = require("./Rules/Player/pick-start-tile");
const pick_generator_1 = require("./Rules/WorldGenerator/pick-generator");
const start_1 = require("./Rules/Engine/start");
const terrain_changed_1 = require("./Rules/Tile/terrain-changed");
const yield_1 = require("./Rules/Tile/yield");
const register = (game) => game.rules.register(...(0, built_1.default)(game), ...(0, pick_generator_1.default)(game), ...(0, pick_start_tile_1.default)(game), ...(0, start_1.default)(game), ...(0, terrain_changed_1.default)(game), ...(0, yield_1.default)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map