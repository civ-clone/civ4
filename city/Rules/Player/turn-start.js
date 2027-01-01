"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TileReassigned_1 = require("@civ-clone/core-city/Rules/TileReassigned");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const getRules = (game) => [
    new TurnStart_1.default('civ4-city:player/turn-start/leave-lost-tiles', new Priority_1.default(0), // X High, before anything is made of them
    new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => game.workedTiles
        .getByCity(city)
        .filter((worked) => worked.tile() !== city.tile() &&
        ![null, player].includes((0, TileOwner_1.holderOf)(worked.tile())))
        .forEach((worked) => {
        game.workedTiles.unregister(worked);
        game.rules.process(TileReassigned_1.default, city, worked.tile());
    })))),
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