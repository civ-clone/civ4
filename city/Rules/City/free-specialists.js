"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FreeSpecialists_1 = require("@civ-clone/base-city-lifecycle/Rules/FreeSpecialists");
const specialists_1 = require("../../lib/specialists");
/** Those a city has besides its own people. */
const getRules = (game) => [
    new FreeSpecialists_1.default('civ4-city:city/free-specialists', new Effect_1.default((city) => (0, specialists_1.freeSpecialistsOf)(city, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=free-specialists.js.map