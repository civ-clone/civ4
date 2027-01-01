"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.settle = void 0;
const assignWorkers_1 = require("@civ-clone/base-city-lifecycle/lib/assignWorkers");
/** Has as many of `city`'s people at work as aren't angry, now that something they care about may have changed. */
const settle = (city, game) => (0, assignWorkers_1.settleCitizens)(city, game.playerWorlds, game.cityGrowth, game.workedTiles, game.specialists, game.availableSpecialists, game.rules);
exports.settle = settle;
exports.default = exports.settle;
//# sourceMappingURL=settle.js.map