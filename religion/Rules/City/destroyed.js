"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
/** A city that's gone has no religion. One that was holy to somebody is holy no more, and nowhere else is instead. */
const getRules = (game) => [
    new Destroyed_1.default('civ4-religion:city/destroyed/religions', new Effect_1.default((city) => game.extension(CityPressure_1.cityPressures).forget(city))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map