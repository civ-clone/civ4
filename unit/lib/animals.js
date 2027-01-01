"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isForAnimals = exports.isWild = exports.isAnimal = void 0;
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const improvementTable_1 = require("../../improvements/improvementTable");
const resourceOn_1 = require("../../resources/lib/resourceOn");
const unitTable_1 = require("../unitTable");
/** Whether `unit` is an animal, which keeps to where nobody lives. */
const isAnimal = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.animal) === true; };
exports.isAnimal = isAnimal;
/** Whether `tile` is nobody's, which is all an animal comes near, even to attack. */
const isWild = (tile, { cities }) => (0, TileOwner_1.holderOf)(tile) === null && cities.getByTile(tile) === null;
exports.isWild = isWild;
/** Whether an animal goes onto `tile`: a wild one with nothing on it of interest to anybody, and no one there. */
const isForAnimals = (tile, game) => (0, exports.isWild)(tile, game) &&
    (0, resourceOn_1.resourceOn)(tile, game.terrainFeatures) === null &&
    game.tileImprovements
        .getByTile(tile)
        .every((improvement) => (0, improvementTable_1.knownImprovement)(improvement) === null) &&
    game.units.getByTile(tile).length === 0;
exports.isForAnimals = isForAnimals;
//# sourceMappingURL=animals.js.map