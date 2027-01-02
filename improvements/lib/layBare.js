"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.layBare = void 0;
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const terrainTable_1 = require("../../world/terrainTable");
const forgetYields_1 = require("../../world/lib/forgetYields");
const improvementTable_1 = require("../improvementTable");
/** Takes what was made of `tile`, but for its roads, and whatever grew or lay on it. */
const layBare = (tile, game) => {
    game.tileImprovements
        .getByTile(tile)
        .filter((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null)
        .forEach((improvement) => game.rules.process(Removed_1.default, tile, improvement));
    game.terrainFeatures.unregister(...game.terrainFeatures
        .getByTerrain(tile.terrain())
        .filter((feature) => (0, terrainTable_1.featureEntry)(feature) !== null));
    (0, forgetYields_1.forgetYields)(game, tile);
};
exports.layBare = layBare;
exports.default = exports.layBare;
//# sourceMappingURL=layBare.js.map