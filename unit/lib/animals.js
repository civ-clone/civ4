"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isForAnimals = exports.isWild = void 0;
const guests_1 = require("./guests");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../../improvements/improvementTable");
const resourceOn_1 = require("../../resources/lib/resourceOn");
/** Whether `tile` is nobody's, which is all an animal comes near, even to attack. */
const isWild = (tile, { cities }) => (0, TileOwner_1.holderOf)(tile) === null && cities.getByTile(tile) === null;
exports.isWild = isWild;
/** Whether an animal goes onto `tile`: a wild one with nothing on it of interest to anybody, and no one there. */
const isForAnimals = (tile, game) => (0, exports.isWild)(tile, game) &&
    (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures) === null &&
    game.tileImprovements
        .getByTile(tile)
        .every((improvement) => (0, improvementTable_1.knownImprovement)(improvement) === null) &&
    // But for a spy, whom nobody knows of.
    game.units.getByTile(tile).every(guests_1.isUnseen);
exports.isForAnimals = isForAnimals;
//# sourceMappingURL=animals.js.map