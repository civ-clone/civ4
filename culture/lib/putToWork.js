"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.putToWork = void 0;
const Specialists_1 = require("../../city/Specialists");
const assignWorkers_1 = require("@civ-clone/base-city-lifecycle/lib/assignWorkers");
/**
 * Has `city`'s people find work again on the land it has: it has just come by it, or come by it again. Those who were left
 *  with nothing to do go back to it, and specialists go on as they are.
 */
const putToWork = (city, game) => {
    if (!city.destroyed()) {
        game.specialists.unregister(...game.specialists
            .getByCity(city)
            .filter((specialist) => specialist instanceof Specialists_1.Citizen));
        (0, assignWorkers_1.reassignWorkers)(city, game.playerWorlds, game.cityGrowth, game.workedTiles, game.specialists, game.availableSpecialists, game.rules);
    }
};
exports.putToWork = putToWork;
exports.default = exports.putToWork;
//# sourceMappingURL=putToWork.js.map