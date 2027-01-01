"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const BuiltBy_1 = require("./BuiltBy");
const CityTemper_1 = require("./CityTemper");
const CultureInCity_1 = require("./CultureInCity");
const CultureOnTile_1 = require("./CultureOnTile");
const built_by_1 = require("./Rules/CityImprovement/built-by");
const changes_1 = require("./Rules/City/changes");
const yield_1 = require("./Rules/City/yield");
const process_yield_1 = require("./Rules/City/process-yield");
const turn_start_1 = require("./Rules/Player/turn-start");
const unrest_1 = require("./Rules/City/unrest");
const register = (game) => {
    // So that a saved game knows them.
    game.classes.register(BuiltBy_1.default, CityTemper_1.default, CultureInCity_1.default, CultureOnTile_1.default);
    game.rules.register(...(0, built_by_1.default)(game), ...(0, changes_1.default)(game), ...(0, yield_1.default)(game), ...(0, process_yield_1.default)(game), ...(0, turn_start_1.default)(game), ...(0, unrest_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map