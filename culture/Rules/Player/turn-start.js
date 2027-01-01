"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const CityTemper_1 = require("../../CityTemper");
const borders_1 = require("../../lib/borders");
const revolt_1 = require("../../lib/revolt");
const putToWork_1 = require("../../lib/putToWork");
const sendHome_1 = require("../../lib/sendHome");
const getRules = (game) => [
    // Before they make anything for somebody they'd sooner not belong to.
    new TurnStart_1.default('civ4-culture:player/turn-start/revolts', new Priority_1.default(500), new Effect_1.default((player) => [...game.cities.getByPlayer(player)]
        .filter((city) => !city.destroyed())
        .forEach((city) => (0, revolt_1.mayRevolt)(city, game)))),
    // Once its cities have made what they do.
    new TurnStart_1.default('civ4-culture:player/turn-start/borders', new Priorities_1.Low(), new Effect_1.default((player) => {
        const tempers = game.extension(CityTemper_1.cityTempers), calmed = [];
        game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed())
            .forEach((city) => {
            const temper = tempers.forCity(city);
            temper.note(game.cityGrowth.getByCity(city).size());
            if (temper.unrest() > 0) {
                temper.setUnrest(temper.unrest() - 1);
                if (temper.unrest() === 0) {
                    calmed.push(city);
                }
            }
        });
        (0, borders_1.drawBorders)(game);
        // Its land is its own again.
        calmed.forEach((city) => (0, putToWork_1.putToWork)(city, game));
        (0, sendHome_1.sendHome)(game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map