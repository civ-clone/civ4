"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const TerrainChanged_1 = require("@civ-clone/core-world/Rules/TerrainChanged");
const replaceFeatures_1 = require("@civ-clone/base-terrain-feature/lib/replaceFeatures");
const forgetYields_1 = require("../../lib/forgetYields");
/** A tile given other ground keeps what's over it, its rivers among it, and its yields are worked out again. */
const getRules = (game) => [
    new TerrainChanged_1.default('civ4-world:tile/terrain-changed/features', new High_1.default(), new Effect_1.default((0, replaceFeatures_1.carryFeatures)(game.terrainFeatures))),
    new TerrainChanged_1.default('civ4-world:tile/terrain-changed/yields', new Effect_1.default((tile) => (0, forgetYields_1.forgetYields)(game, tile))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terrain-changed.js.map