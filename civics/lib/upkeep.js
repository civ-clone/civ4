"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civicUpkeep = exports.upkeepOf = void 0;
const civics_1 = require("./civics");
const computersPay_1 = require("../../difficulty/computersPay");
const defines_1 = require("../../tables/defines");
const level_1 = require("../../difficulty/level");
const traits_1 = require("../../civilizations/lib/traits");
const upkeeps_1 = require("../../tables/upkeeps");
/** What `civic` costs `player` a turn: by how many people they have, and how many cities. */
const upkeepOf = (player, civic, game) => {
    const upkeep = upkeeps_1.upkeeps.find(({ key }) => key === civic.upkeep);
    if (upkeep === undefined) {
        return 0;
    }
    const cities = game.cities.getByPlayer(player), people = cities.reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0), option = civics_1.civicOptions.indexOf(civic.civicOptionType), part = (count, percent) => Math.floor((Math.max(0, count) * percent) / 100), percents = [
        Math.max(0, 100 + (0, traits_1.traitTotal)(player, ({ upkeepModifier }) => upkeepModifier)),
        (0, level_1.levelOf)(player, game.difficulty, game.clients).civicUpkeepPercent,
    ];
    return (0, computersPay_1.computersPay)(player, percents.reduce((total, percent) => Math.floor((total * percent) / 100), part(people + defines_1.defines.UPKEEP_POPULATION_OFFSET - option, upkeep.populationPercent) +
        part(cities.length +
            defines_1.defines.UPKEEP_CITY_OFFSET +
            option -
            Math.floor(civics_1.civicOptions.length / 2), upkeep.cityPercent)), ({ aiCivicUpkeepPercent }) => aiCivicUpkeepPercent, game, 0);
};
exports.upkeepOf = upkeepOf;
/** What all of `player`'s civics do. */
const civicUpkeep = (player, game) => (0, civics_1.civicsOf)(player, game).reduce((total, civic) => total + (0, exports.upkeepOf)(player, civic, game), 0);
exports.civicUpkeep = civicUpkeep;
//# sourceMappingURL=upkeep.js.map