"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.branchesCost = exports.branchCost = void 0;
const civics_1 = require("../../civics/lib/civics");
const corporations_1 = require("./corporations");
const costs_1 = require("../../treasury/lib/costs");
const level_1 = require("../../difficulty/level");
const worldSize_1 = require("../../world/lib/worldSize");
/** `amount` by each of `percents` in turn, rounded down each time. */
const times = (amount, ...percents) => percents.reduce((total, percent) => Math.floor((total * percent) / 100), amount);
/** What a branch of `corporation` in `city` would cost its player a turn, in hundredths of a gold. */
const branchCost = (city, corporation, game) => {
    const player = city.player(), size = game.cityGrowth.getByCity(city).size(), 
    // What whoever runs it is paid, and something for each resource it has to work with.
    base = 100 *
        Object.values(corporation.headquarterCommerces).reduce((total, amount) => total + amount, 0) +
        times(corporation.maintenance * (0, corporations_1.suppliesIn)(city, corporation, game), (0, worldSize_1.worldSizeOf)(game.landMasses).corporationMaintenancePercent), cost = times(Math.floor((base * (size + 17)) / 18), (0, level_1.levelOf)(player, game.difficulty, game.clients)
        .corporationMaintenancePercent, Math.max(0, 100 +
        (0, civics_1.civicTotal)(player, ({ corporationMaintenanceModifier }) => corporationMaintenanceModifier, game)));
    // It's out of inflation's reach: that's put on again with all else that a player pays.
    return Math.floor((cost * 100) / (100 + (0, costs_1.inflationFor)(player, game)));
};
exports.branchCost = branchCost;
/** What all the branches in `city` that do anything cost its player a turn, in hundredths of a gold. */
const branchesCost = (city, game) => (0, corporations_1.corporationsIn)(city, game)
    .filter((corporation) => (0, corporations_1.isActiveIn)(city, corporation, game))
    .reduce((total, corporation) => total + (0, exports.branchCost)(city, corporation, game), 0);
exports.branchesCost = branchesCost;
exports.default = exports.branchesCost;
//# sourceMappingURL=upkeep.js.map