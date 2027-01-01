"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Player/action");
const added_1 = require("./Rules/Player/added");
const excess_rate_1 = require("./Rules/Player/excess-rate");
const max_rate_1 = require("./Rules/Player/max-rate");
const registerAvailableTradeRates_1 = require("./registerAvailableTradeRates");
const split_1 = require("./Rules/City/split");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    (0, registerAvailableTradeRates_1.registerAvailableTradeRates)(game.availableTradeRates);
    game.rules.register(...(0, action_1.default)(game), ...(0, added_1.default)(game), ...(0, excess_rate_1.default)(), ...(0, max_rate_1.default)(game), ...(0, split_1.default)(game), ...(0, turn_start_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map