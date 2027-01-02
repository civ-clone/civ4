"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../../city/Yields");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const SpyNetwork_1 = require("../../SpyNetwork");
/**
 * What a city makes of espionage goes with the rest of its player's, to be shared out once they all have. It's taken with its
 *  food, as its culture is: only a city's food, production and trade are ever brought in by themselves.
 */
const getRules = (game) => [
    new ProcessYield_1.default('civ4-espionage:city/process-yield/made', new Priorities_1.Low(), new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Food), new Effect_1.default((cityYield, city, yields) => {
        const made = (0, reduceYields_1.reduceYield)(yields, Yields_1.Espionage);
        if (made > 0 && !city.destroyed()) {
            game.extension(SpyNetwork_1.spyNetworks).forPlayer(city.player()).make(made);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map