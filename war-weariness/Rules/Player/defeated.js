"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const WarWeariness_1 = require("../../WarWeariness");
/** There's nobody left to be tired, or to be tired of. */
const getRules = (game) => [
    new Defeated_1.default('civ4-war-weariness:player/defeated', new Effect_1.default((player) => game.extension(WarWeariness_1.warWeariness).forget(player))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map