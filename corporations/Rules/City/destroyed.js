"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FoundedCorporation_1 = require("../../FoundedCorporation");
/** A city that's gone has no branches. A corporation that was run from it goes on, run from nowhere. */
const getRules = (game) => [
    new Destroyed_1.default('civ4-corporations:city/destroyed/branches', new Effect_1.default((city) => game
        .extension(FoundedCorporation_1.foundedCorporations)
        .entries()
        .forEach((founded) => founded.forget(city)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=destroyed.js.map