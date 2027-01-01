"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const cityStatus_1 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const celebration_1 = require("../../lib/celebration");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const causes_1 = require("../../../city/lib/causes");
const defines_1 = require("../../../tables/defines");
const inDisorder_1 = require("../../../city/lib/inDisorder");
const health_1 = require("../../../health/lib/health");
const mood_1 = require("../../lib/mood");
/** Once its turn is done, a large city that's happy and healthy may celebrate until the next, the likelier the larger it is. */
const getRules = (game) => [
    new TurnStart_1.default('civ4-happiness:player/turn-start/celebrate', new Priorities_1.Low(), new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
        const size = game.cityGrowth.getByCity(city).size(), celebrates = size >= defines_1.defines.WE_LOVE_THE_KING_POPULATION_MIN_POPULATION &&
            !(0, inDisorder_1.inDisorder)(city, [], game) &&
            (0, causes_1.added)((0, mood_1.moodOf)(city, game)) >= 0 &&
            (0, causes_1.added)((0, health_1.healthOf)(city, game)) >= 0 &&
            Math.floor(game.rng() * defines_1.defines.WE_LOVE_THE_KING_RAND) < size;
        (0, cityStatus_1.updateCityStatus)(celebration_1.LEADER_CELEBRATION, city, celebrates, (0, cityStatus_1.cityStatus)(celebration_1.LEADER_CELEBRATION, city, game.pendingEffects), game.pendingEffects, () => game.engine.emit('city:leader-celebration', city));
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=celebrate.js.map