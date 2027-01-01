"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ice = exports.Coast = exports.Tundra = exports.Plains = exports.Ocean = exports.Mountains = exports.Grassland = exports.Desert = void 0;
const Types_1 = require("@civ-clone/core-terrain/Types");
var Desert_1 = require("@civ-clone/base-terrain-desert/Desert");
Object.defineProperty(exports, "Desert", { enumerable: true, get: function () { return Desert_1.Desert; } });
var Grassland_1 = require("@civ-clone/base-terrain-grassland/Grassland");
Object.defineProperty(exports, "Grassland", { enumerable: true, get: function () { return Grassland_1.Grassland; } });
// Civilization IV's Peak.
var Mountains_1 = require("@civ-clone/base-terrain-mountains/Mountains");
Object.defineProperty(exports, "Mountains", { enumerable: true, get: function () { return Mountains_1.Mountains; } });
var Ocean_1 = require("@civ-clone/base-terrain-ocean/Ocean");
Object.defineProperty(exports, "Ocean", { enumerable: true, get: function () { return Ocean_1.Ocean; } });
var Plains_1 = require("@civ-clone/base-terrain-plains/Plains");
Object.defineProperty(exports, "Plains", { enumerable: true, get: function () { return Plains_1.Plains; } });
var Tundra_1 = require("@civ-clone/base-terrain-tundra/Tundra");
Object.defineProperty(exports, "Tundra", { enumerable: true, get: function () { return Tundra_1.Tundra; } });
/** Water beside the land, and a lake's. */
class Coast extends Types_1.Water {
}
exports.Coast = Coast;
/** Land under ice. */
class Ice extends Types_1.Land {
}
exports.Ice = Ice;
//# sourceMappingURL=Terrains.js.map