"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const FoundedReligion_1 = require("@civ-clone/core-religion/FoundedReligion");
const PlayerReligion_1 = require("./PlayerReligion");
const action_1 = require("./Rules/Player/action");
const yield_1 = require("./Rules/City/yield");
const complete_1 = require("./Rules/Research/complete");
const destroyed_1 = require("./Rules/City/destroyed");
const religionTable_1 = require("./religionTable");
const ReligionRegistry_1 = require("@civ-clone/core-religion/ReligionRegistry");
const spread_1 = require("./Rules/Unit/spread");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    const all = religionTable_1.religionTable.map(({ religion }) => religion);
    // So that a saved game knows them.
    game.classes.register(...all, CityPressure_1.default, FoundedReligion_1.default, PlayerReligion_1.default);
    game.extension(ReligionRegistry_1.religions).register(...all);
    game.rules.register(...(0, action_1.default)(game), ...(0, yield_1.default)(game), ...(0, complete_1.default)(game), ...(0, destroyed_1.default)(game), ...(0, spread_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map