"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const CityTemper_1 = require("../../CityTemper");
const defines_1 = require("../../../tables/defines");
const revolt_1 = require("../../lib/revolt");
const redraw_1 = require("../../lib/redraw");
const sendHome_1 = require("../../lib/sendHome");
const getRules = (game) => [
    // Before they make anything for somebody they'd sooner not belong to.
    new TurnStart_1.default('civ4-culture:player/turn-start/revolts', new Priority_1.default(500), new Effect_1.default((player) => [...game.cities.getByPlayer(player)]
        .filter((city) => !city.destroyed())
        .forEach((city) => (0, revolt_1.mayRevolt)(city, game)))),
    // Once its cities have made what they do.
    new TurnStart_1.default('civ4-culture:player/turn-start/borders', new Priorities_1.Low(), new Effect_1.default((player) => {
        const tempers = game.extension(CityTemper_1.cityTempers);
        game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed())
            .forEach((city) => {
            const temper = tempers.forCity(city);
            temper.note(game.cityGrowth.getByCity(city).size());
            temper.mend(defines_1.defines.CITY_DEFENSE_DAMAGE_HEAL_RATE);
            if (temper.unrest() > 0) {
                temper.setUnrest(temper.unrest() - 1);
            }
        });
        (0, redraw_1.redraw)(game);
        (0, sendHome_1.sendHome)(game);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map