"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Town = exports.Village = exports.Hamlet = exports.Cottage = exports.Workshop = exports.Winery = exports.Windmill = exports.WhalingBoats = exports.Well = exports.Watermill = exports.Quarry = exports.Plantation = exports.Pasture = exports.OffshorePlatform = exports.Lumbermill = exports.Fort = exports.ForestPreserve = exports.FishingBoats = exports.Farm = exports.Camp = exports.Road = exports.Railroad = exports.Mine = void 0;
const TileImprovement_1 = require("@civ-clone/core-tile-improvement/TileImprovement");
var Mine_1 = require("@civ-clone/base-tile-improvement-mine/Mine");
Object.defineProperty(exports, "Mine", { enumerable: true, get: function () { return Mine_1.Mine; } });
var Railroad_1 = require("@civ-clone/base-tile-improvement-railroad/Railroad");
Object.defineProperty(exports, "Railroad", { enumerable: true, get: function () { return Railroad_1.Railroad; } });
var Road_1 = require("@civ-clone/base-tile-improvement-road/Road");
Object.defineProperty(exports, "Road", { enumerable: true, get: function () { return Road_1.Road; } });
class Camp extends TileImprovement_1.default {
}
exports.Camp = Camp;
class Farm extends TileImprovement_1.default {
}
exports.Farm = Farm;
class FishingBoats extends TileImprovement_1.default {
}
exports.FishingBoats = FishingBoats;
class ForestPreserve extends TileImprovement_1.default {
}
exports.ForestPreserve = ForestPreserve;
class Fort extends TileImprovement_1.default {
}
exports.Fort = Fort;
class Lumbermill extends TileImprovement_1.default {
}
exports.Lumbermill = Lumbermill;
class OffshorePlatform extends TileImprovement_1.default {
}
exports.OffshorePlatform = OffshorePlatform;
class Pasture extends TileImprovement_1.default {
}
exports.Pasture = Pasture;
class Plantation extends TileImprovement_1.default {
}
exports.Plantation = Plantation;
class Quarry extends TileImprovement_1.default {
}
exports.Quarry = Quarry;
class Watermill extends TileImprovement_1.default {
}
exports.Watermill = Watermill;
class Well extends TileImprovement_1.default {
}
exports.Well = Well;
class WhalingBoats extends TileImprovement_1.default {
}
exports.WhalingBoats = WhalingBoats;
class Windmill extends TileImprovement_1.default {
}
exports.Windmill = Windmill;
class Winery extends TileImprovement_1.default {
}
exports.Winery = Winery;
class Workshop extends TileImprovement_1.default {
}
exports.Workshop = Workshop;
// A Cottage grows into each of the others in turn as people work its tile.
class Cottage extends TileImprovement_1.default {
}
exports.Cottage = Cottage;
class Hamlet extends TileImprovement_1.default {
}
exports.Hamlet = Hamlet;
class Village extends TileImprovement_1.default {
}
exports.Village = Village;
class Town extends TileImprovement_1.default {
}
exports.Town = Town;
//# sourceMappingURL=TileImprovements.js.map