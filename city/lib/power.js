"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasCleanPower = exports.hasPower = void 0;
const resources_1 = require("../../network/lib/resources");
const buildings_1 = require("../../buildings/lib/buildings");
// The Three Gorges Dam, say: its player's every city on the same land has what it makes, and it's clean.
const isOnCleanLand = (city, game) => {
    const here = game.landMasses.getByTile(city.tile());
    return game.cities
        .getByPlayer(city.player())
        .some((other) => (0, buildings_1.workingIn)(other, game).some(({ entry }) => entry.areaCleanPower) &&
        game.landMasses.getByTile(other.tile()) === here);
};
// What gives `city` electricity, and whether each is dirty.
const plantsOf = (city, game) => {
    const resources = (0, resources_1.resourcesOf)(city, game);
    return (0, buildings_1.workingIn)(city, game)
        .filter(({ entry: { power, powerBonus } }) => power || (powerBonus !== undefined && resources.has(powerBonus)))
        .map(({ entry }) => entry.dirtyPower === true);
};
/** Whether `city` has electricity. */
const hasPower = (city, game) => plantsOf(city, game).length > 0 || isOnCleanLand(city, game);
exports.hasPower = hasPower;
/** Whether any of it is clean, in which case none of it makes anybody ill. */
const hasCleanPower = (city, game) => plantsOf(city, game).includes(false) || isOnCleanLand(city, game);
exports.hasCleanPower = hasCleanPower;
//# sourceMappingURL=power.js.map