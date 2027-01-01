"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Barbarian_1 = require("@civ-clone/base-civilization-barbarian/Barbarian");
const CityName_1 = require("@civ-clone/core-civilization/CityName");
const cityNames_1 = require("./lib/cityNames");
const start_1 = require("./Rules/Turn/start");
const register = (game) => {
    game.cityNames.register(...cityNames_1.cityNames.map((name) => new CityName_1.default(name, Barbarian_1.default)));
    game.rules.register(...(0, start_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map