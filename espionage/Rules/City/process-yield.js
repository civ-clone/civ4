"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const SpyNetwork_1 = require("../../SpyNetwork");
/** What a city makes of espionage goes with the rest of its player's, to be shared out once they all have. */
const getRules = (game) => [
    new ProcessYield_1.default('civ4-espionage:city/process-yield/made', new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Espionage && cityYield.value() > 0), new Effect_1.default((cityYield, city) => game
        .extension(SpyNetwork_1.spyNetworks)
        .forPlayer(city.player())
        .make(cityYield.value()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map