"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Fortune_1 = require("../../Fortune");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-world/Rules/Yield");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/** What events have a tile make more or less of. */
const getRules = (game) => [
    new Yield_1.Yield('civ4-events:tile/yield/event', new Effect_1.default((tile) => (0, yieldTypes_1.yieldsOf)(Object.fromEntries((0, Fortune_1.fortunesOf)(tile, Fortune_1.YIELD, game)), 'event'))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map