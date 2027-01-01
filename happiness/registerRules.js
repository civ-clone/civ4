"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const celebration_1 = require("./lib/celebration");
const celebrate_1 = require("./Rules/Player/celebrate");
const yield_1 = require("./Rules/City/yield");
const destroyed_1 = require("./Rules/City/destroyed");
const garrison_1 = require("./Rules/Unit/garrison");
const idle_1 = require("./Rules/City/idle");
const cityStatus_1 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    // With the rules, so that a celebration in a saved game can still end.
    (0, cityStatus_1.registerCityStatusHandler)(celebration_1.LEADER_CELEBRATION, 'city:leader-celebration-ended', game.pendingEffects, game.engine);
    game.rules.register(...(0, celebrate_1.getRules)(game), ...(0, yield_1.getRules)(game), ...(0, destroyed_1.getRules)(game), ...(0, idle_1.getRules)(), ...(0, garrison_1.getRules)(game), ...(0, turn_start_1.getRules)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map