"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const found_1 = require("../../lib/found");
const spread_1 = require("../../lib/spread");
const PlayerReligion_1 = require("../../PlayerReligion");
const getRules = (game) => [
    new TurnStart_1.default('civ4-religion:player/turn-start/settle', new Priority_1.default(0), new Effect_1.default((player) => {
        var _a;
        (_a = game.extension(PlayerReligion_1.playerReligions).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.settle();
        (0, found_1.foundForgotten)(game);
    })),
    // Once its cities have made what they do.
    new TurnStart_1.default('civ4-religion:player/turn-start/spread', new Priorities_1.Low(), new Effect_1.default((player) => [...game.cities.getByPlayer(player)]
        .filter((city) => !city.destroyed())
        .forEach((city) => (0, spread_1.mayComeTo)(city, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map