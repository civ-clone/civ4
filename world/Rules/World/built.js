"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TerrainFeatures_1 = require("../../TerrainFeatures");
const RandomWorld_1 = require("../../RandomWorld");
const landMasses_1 = require("../../lib/landMasses");
const shapeWorld_1 = require("../../lib/shapeWorld");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Shaped_1 = require("@civ-clone/core-world/Rules/Shaped");
const layRivers_1 = require("../../lib/layRivers");
/**
 * Once a generator has made the land: what lies over the ground is told from it, its rivers run, and the rest follows
 *  from those. All before start tiles are chosen, which read what a tile makes. A world that was drawn keeps the water it
 *  was given, and has rivers laid only if it has none.
 */
const getRules = ({ landMasses, rng, terrainFeatures, }) => [
    new Shaped_1.default('civ4-world:world/shaped/terrain', new High_1.default(), new Effect_1.default((world) => {
        const random = world.generatorId() === RandomWorld_1.default.id;
        if (random) {
            (0, shapeWorld_1.fillLakes)(world);
        }
        (0, shapeWorld_1.shapeWater)(world);
        (0, shapeWorld_1.shapeLand)(world, terrainFeatures, rng);
        if (random ||
            !terrainFeatures.entries().some((feature) => feature instanceof TerrainFeatures_1.River)) {
            (0, layRivers_1.default)(world, terrainFeatures, rng);
        }
        if (random) {
            (0, shapeWorld_1.addLakes)(world, terrainFeatures, rng);
            (0, landMasses_1.surveyLand)(world, landMasses);
        }
        (0, shapeWorld_1.shapeFeatures)(world, terrainFeatures, rng);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=built.js.map