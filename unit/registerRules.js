"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const combat_1 = require("./Rules/Unit/combat");
const created_1 = require("./Rules/Unit/created");
const defeated_1 = require("./Rules/Unit/defeated");
const destroyed_1 = require("./Rules/Unit/destroyed");
const healing_1 = require("./Rules/Unit/healing");
const stillness_1 = require("./Rules/Unit/stillness");
const strength_1 = require("./Rules/Unit/strength");
const traits_1 = require("./Rules/Unit/traits");
const yield_1 = require("./Rules/Unit/yield");
const winsOverBarbarians_1 = require("./Rules/Unit/winsOverBarbarians");
const register = (game) => game.rules.register(
// First, so that no rule below can be asked about a unit before its traits are declared.
...(0, traits_1.default)(), ...(0, combat_1.default)(game), ...(0, created_1.default)(game.units, game.engine), ...(0, defeated_1.default)(game), ...(0, destroyed_1.default)(game.units, game.unitImprovements, game.engine, game.transports, game.unitLosses), ...(0, healing_1.default)(game), ...(0, stillness_1.default)(game), ...(0, strength_1.default)(game), ...(0, yield_1.default)(game), ...(0, winsOverBarbarians_1.default)(game));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map