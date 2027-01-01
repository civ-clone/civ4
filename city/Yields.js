"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Espionage = exports.Culture = exports.Trade = exports.Research = exports.Production = exports.PopulationSupportFood = exports.Gold = exports.Food = void 0;
const Yield_1 = require("@civ-clone/core-yield/Yield");
var Yields_1 = require("@civ-clone/library-city/Yields");
Object.defineProperty(exports, "Food", { enumerable: true, get: function () { return Yields_1.Food; } });
Object.defineProperty(exports, "Gold", { enumerable: true, get: function () { return Yields_1.Gold; } });
Object.defineProperty(exports, "PopulationSupportFood", { enumerable: true, get: function () { return Yields_1.PopulationSupportFood; } });
Object.defineProperty(exports, "Production", { enumerable: true, get: function () { return Yields_1.Production; } });
Object.defineProperty(exports, "Research", { enumerable: true, get: function () { return Yields_1.Research; } });
Object.defineProperty(exports, "Trade", { enumerable: true, get: function () { return Yields_1.Trade; } });
var Culture_1 = require("@civ-clone/base-yield-culture/Culture");
Object.defineProperty(exports, "Culture", { enumerable: true, get: function () { return Culture_1.Culture; } });
/** What a city puts into finding out about everybody else. */
class Espionage extends Yield_1.default {
}
exports.Espionage = Espionage;
//# sourceMappingURL=Yields.js.map