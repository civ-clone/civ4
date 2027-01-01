"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FeatureCleared_1 = require("../FeatureCleared");
const improvementTable_1 = require("../../improvementTable");
const terrainTable_1 = require("../../../world/terrainTable");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const forgetYields_1 = require("../../../world/lib/forgetYields");
/** What's cleared is gone. */
const getRules = (game) => [
    new FeatureCleared_1.default('civ4-improvements:tile/feature-cleared', new Effect_1.default((tile, feature) => {
        game.terrainFeatures.unregister(...game.terrainFeatures
            .getByTerrain(tile.terrain())
            .filter((growing) => { var _a; return ((_a = (0, terrainTable_1.featureEntry)(growing)) === null || _a === void 0 ? void 0 : _a.key) === feature; }));
        // What's made of woods goes with them.
        game.tileImprovements
            .getByTile(tile)
            .filter((improvement) => { var _a; return (_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.requiresFeature; })
            .forEach((improvement) => {
            game.rules.process(Removed_1.default, tile, improvement);
        });
        (0, forgetYields_1.forgetYields)(game, tile);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cleared.js.map