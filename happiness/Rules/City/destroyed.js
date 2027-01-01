"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const celebration_1 = require("../../lib/celebration");
const cityStatus_1 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
/** A city that's gone has nothing left to celebrate, and nor does one that's taken. */
const getRules = ({ pendingEffects, }) => [
    new Destroyed_1.default('civ4-happiness:city/destroyed/celebration', new Effect_1.default((city) => (0, cityStatus_1.forgetCityStatuses)(city, [celebration_1.LEADER_CELEBRATION], pendingEffects))),
    new Captured_1.default('civ4-happiness:city/captured/celebration', new Effect_1.default((city) => (0, cityStatus_1.forgetCityStatuses)(city, [celebration_1.LEADER_CELEBRATION], pendingEffects))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map