"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const defines_1 = require("../../../tables/defines");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const tire_1 = require("../../lib/tire");
/** Taking a city tires those who took it. */
const getRules = (game) => [
    new Captured_1.default('civ4-war-weariness:city/captured', 
    // While the land is still as it was fought over: it's handed over at 500.
    new Priority_1.default(400), new Criterion_1.default((city, captor, loser, cause) => !(0, Revolt_1.isRevolt)(cause) && (0, enemies_1.areEnemies)(captor, loser, game)), new Effect_1.default((city, captor, loser) => (0, tire_1.tire)(captor, loser, city.tile(), defines_1.defines.WW_CAPTURED_CITY, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map