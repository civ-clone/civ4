"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const traits_1 = require("../../lib/traits");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/** What each city of a leader's makes for nothing: a Creative one's has culture. */
const getRules = () => [
    new Yield_1.Yield('civ4-civilizations:city/yield/free', new Effect_1.default((city) => (0, traits_1.traitsOf)(city.player()).flatMap(({ commerceChanges, key }) => (0, yieldTypes_1.yieldsOf)(commerceChanges, key)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map