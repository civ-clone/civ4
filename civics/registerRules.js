"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const PlayerCivics_1 = require("./PlayerCivics");
const action_1 = require("./Rules/Player/action");
const anarchy_1 = require("./Rules/City/anarchy");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const spend_1 = require("./Rules/City/spend");
const strainRules_1 = require("@civ-clone/base-city-strain/strainRules");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    // So that a saved game knows it.
    game.classes.register(PlayerCivics_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, anarchy_1.default)(game), ...(0, spend_1.default)(game), 
    // A person who's given a city has it as it is. To a computer player it starts afresh.
    ...(0, strainRules_1.default)('civ4-civics', game, {
        outlastsGift: (city, player) => (0, isHuman_1.default)(player, game.clients),
    }), ...(0, turn_start_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map