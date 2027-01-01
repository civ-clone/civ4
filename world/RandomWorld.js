"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.randomWorld = void 0;
const Terrains_1 = require("./Terrains");
const Forest_1 = require("@civ-clone/base-terrain-forest/Forest");
const Hills_1 = require("@civ-clone/base-terrain-hills/Hills");
const Jungle_1 = require("@civ-clone/base-terrain-jungle/Jungle");
const Swamp_1 = require("@civ-clone/base-terrain-swamp/Swamp");
/**
 * What a random world is made of. Its hills, woods and swamps are made as terrains, as other games have them, and then
 *  into what lies over the ground here (`lib/shapeLand`). Its rivers are laid once it's there (`lib/layRivers`).
 */
exports.randomWorld = {
    id: 'civ4-random',
    evenly: true,
    // About what the game's own Low, Medium and High sea levels leave, highest first. A guess, as its map scripts set them.
    land: [0.22, 0.29, 0.36],
    poles: false,
    rivers: false,
    youngIsRough: true,
    terrainTypes: [
        Terrains_1.Desert,
        Terrains_1.Plains,
        Terrains_1.Grassland,
        Forest_1.Forest,
        Hills_1.Hills,
        Terrains_1.Mountains,
        Terrains_1.Tundra,
        Terrains_1.Ice,
        Swamp_1.Swamp,
        Jungle_1.Jungle,
        Terrains_1.Ocean,
    ],
};
exports.default = exports.randomWorld;
//# sourceMappingURL=RandomWorld.js.map