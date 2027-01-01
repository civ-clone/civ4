"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const getRules = (game) => [
    // What a computer player's cities take to grow goes by the era they're in by now.
    new TurnStart_1.default('civ4-city:player/turn-start/growth-cost', new Priority_1.default(0), new Effect_1.default((player) => {
        if (!(0, isHuman_1.isHuman)(player, game.clients)) {
            game.cities
                .getByPlayer(player)
                .forEach((city) => game.cityGrowth.getByCity(city).setCost());
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map