"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Shaped_1 = require("@civ-clone/core-world/Rules/Shaped");
const placeResources_1 = require("../../lib/placeResources");
/** Lays the resources once the land, its hills and its rivers are as they'll be, which `world` sees to first. */
const getRules = (terrainFeatureRegistry, randomNumberGenerator) => [
    new Shaped_1.default('civ4-resources:world/shaped/resources', new Effect_1.default((world) => (0, placeResources_1.default)(world, terrainFeatureRegistry, randomNumberGenerator))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=shaped.js.map