"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Destroyed_2 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const Fortune_1 = require("../../Fortune");
/** Nothing's left of what befell a city that's gone, or is somebody else's now, nor a unit that's no more. */
const getRules = (game) => {
    const forget = (of) => game.extension(Fortune_1.fortunes).forget(of);
    return [
        new Captured_1.default('civ4-events:city/captured/forget', new Effect_1.default(forget)),
        new Destroyed_1.Destroyed('civ4-events:city/destroyed/forget', new Effect_1.default(forget)),
        new Transferred_1.default('civ4-events:city/transferred/forget', new Effect_1.default(forget)),
        new Destroyed_2.Destroyed('civ4-events:unit/destroyed/forget', new Effect_1.default(forget)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map