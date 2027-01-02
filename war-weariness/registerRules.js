"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const WarWeariness_1 = require("@civ-clone/base-war-weariness/WarWeariness");
const battle_fought_1 = require("./Rules/Unit/battle-fought");
const captured_1 = require("./Rules/City/captured");
const defeated_1 = require("./Rules/Player/defeated");
const struck_1 = require("./Rules/Unit/struck");
const end_1 = require("./Rules/Turn/end");
const register = (game) => {
    game.classes.register(WarWeariness_1.default);
    game.rules.register(...(0, battle_fought_1.getRules)(game), ...(0, captured_1.getRules)(game), ...(0, defeated_1.getRules)(game), ...(0, struck_1.getRules)(game), ...(0, end_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map