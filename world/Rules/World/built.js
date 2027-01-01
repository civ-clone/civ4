"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const shapeWorld_1 = require("../../lib/shapeWorld");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Shaped_1 = require("@civ-clone/core-world/Rules/Shaped");
const layRivers_1 = require("../../lib/layRivers");
/**
 * Once a generator has made the land: what lies over the ground is told from it, its rivers run, and the rest follows
 *  from those. All before start tiles are chosen, which read what a tile makes.
 */
const getRules = (terrainFeatureRegistry, randomNumberGenerator) => [
    new Shaped_1.default('civ4-world:world/shaped/terrain', new High_1.default(), new Effect_1.default((world) => {
        (0, shapeWorld_1.fillLakes)(world);
        (0, shapeWorld_1.shapeWater)(world);
        (0, shapeWorld_1.shapeLand)(world, terrainFeatureRegistry, randomNumberGenerator);
        (0, layRivers_1.default)(world, terrainFeatureRegistry, randomNumberGenerator);
        (0, shapeWorld_1.addLakes)(world, terrainFeatureRegistry, randomNumberGenerator);
        (0, shapeWorld_1.shapeFeatures)(world, terrainFeatureRegistry, randomNumberGenerator);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map