"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Unhealthiness = exports.Health = void 0;
const Yield_1 = require("@civ-clone/core-yield/Yield");
/** What keeps a city's people well. */
class Health extends Yield_1.default {
}
exports.Health = Health;
/** What makes them ill: whatever there is of it beyond what keeps them well, they eat as much food again. */
class Unhealthiness extends Yield_1.default {
}
exports.Unhealthiness = Unhealthiness;
//# sourceMappingURL=Yields.js.map