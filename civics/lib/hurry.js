"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hurryWithCitizens = exports.citizensToHurry = exports.goldToHurry = exports.noteProgress = exports.hurryAngerTurns = exports.turnsHeld = void 0;
const civics_1 = require("./civics");
const hurries_1 = require("../../tables/hurries");
const modifiers_1 = require("../../city/lib/modifiers");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Yields_1 = require("../../city/Yields");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const CityWorks_1 = require("../../city/CityWorks");
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const defines_1 = require("../../tables/defines");
const inDisorder_1 = require("../../city/lib/inDisorder");
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const buildingTable_1 = require("../../buildings/buildingTable");
const settle_1 = require("../../happiness/lib/settle");
const speeds_1 = require("../../tables/speeds");
const buildings_1 = require("../../buildings/lib/buildings");
const speed = speeds_1.speeds.find(({ key }) => key === 'Normal'), hurryCalled = (kind) => hurries_1.hurries.find(({ key }) => key === kind), withGold = hurryCalled('Gold'), withPeople = hurryCalled('Population');
/** For how many turns an order of its player's is held against them, where it's `turns` at the usual speed. */
const turnsHeld = (turns) => Math.max(1, Math.floor((turns * speed.hurryConscriptAngerPercent) / 100));
exports.turnsHeld = turnsHeld;
/** For how many turns `city` holds being hurried against its player: each time adds as many. */
const hurryAngerTurns = (city, game) => Math.max(1, Math.floor(((0, exports.turnsHeld)(defines_1.defines.HURRY_ANGER_DIVISOR) *
    Math.max(0, (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.hurryAngerModifier) !== null && _a !== void 0 ? _a : 0); }, 100))) /
    100));
exports.hurryAngerTurns = hurryAngerTurns;
/** Whether `city`'s player can hurry so, and it would do as it's told: a unit or a building, a wonder too, but nothing it goes on with for ever. */
const mayHurry = (cityBuild, kind, game) => (0, civics_1.hasCivic)(cityBuild.city().player(), ({ hurrys }) => (hurrys === null || hurrys === void 0 ? void 0 : hurrys[kind]) !== undefined, game) &&
    ((0, buy_1.isBuying)(cityBuild, Unit_1.default) ||
        ((0, buy_1.isBuying)(cityBuild, CityImprovement_1.default) &&
            (0, buildingTable_1.knownBuilding)(cityBuild.building().item()) !== null)) &&
    !(0, inDisorder_1.inDisorder)(cityBuild.city(), [], game);
/** As what 100 becomes, how much more than what's left hurrying counts it as: wonders are dearer, and what's only just begun. */
const hurryPercent = (cityBuild, game) => {
    var _a;
    const building = (0, buildingTable_1.knownBuilding)(cityBuild.building().item());
    return [
        (_a = building === null || building === void 0 ? void 0 : building.entry.hurryCostModifier) !== null && _a !== void 0 ? _a : 0,
        cityBuild.progress().value() === 0 ? defines_1.defines.NEW_HURRY_MODIFIER : 0,
        (0, buildings_1.workingFor)(cityBuild.city().player(), game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.globalHurryModifier) !== null && _a !== void 0 ? _a : 0); }, 0),
    ].reduce((total, modifier) => Math.floor((total * Math.max(0, modifier + 100)) / 100), 100);
};
/** What's left to make, as hurrying counts it. */
const leftOf = (cityBuild, game) => Math.ceil((cityBuild.remaining() * hurryPercent(cityBuild, game)) / 100);
/** Notes that the city has got as far as it has, or as `progress`, with what it's building, so as not to lose it if it turns to something else. */
const noteProgress = (cityBuild, game, progress = cityBuild.progress().value()) => game
    .extension(CityWorks_1.cityWorks)
    .forCity(cityBuild.city())
    .setBegun(cityBuild.building().item(), progress);
exports.noteProgress = noteProgress;
/** What it costs to finish what `cityBuild` is at with gold, or nothing where that can't be done. */
const goldToHurry = (cityBuild, game) => mayHurry(cityBuild, 'Gold', game)
    ? Math.max(1, leftOf(cityBuild, game) * withGold.goldPerProduction)
    : null;
exports.goldToHurry = goldToHurry;
/** What a city would make of `production`, going into what it's building. */
const worthOf = (production, cityBuild, game) => Math.floor((production *
    (0, modifiers_1.percentOf)((0, modifiers_1.productionModifiers)(cityBuild.city(), cityBuild.building().item(), game))) /
    100);
/** How many of `city`'s people it takes to finish what it builds, or nothing where they can't: never more than half of them. */
const citizensToHurry = (city, game) => {
    const cityBuild = game.cityBuilds.getByCity(city);
    if (!mayHurry(cityBuild, 'Population', game)) {
        return null;
    }
    const left = leftOf(cityBuild, game), worth = worthOf(left, cityBuild, game), 
    // The more it would make of their work, the less of it there is to do, as far as that divides.
    work = worth > 0 ? Math.ceil((left * left) / worth) : left, citizens = Math.max(1, Math.ceil(work / withPeople.productionPerPopulation));
    return citizens <= Math.floor(game.cityGrowth.getByCity(city).size() / 2)
        ? citizens
        : null;
};
exports.citizensToHurry = citizensToHurry;
/** Spends them. It's done at the start of the city's next turn, as it would have been, and what they made too much of is left over. */
const hurryWithCitizens = (city, game) => {
    const citizens = (0, exports.citizensToHurry)(city, game);
    if (citizens === null) {
        return false;
    }
    const cityBuild = game.cityBuilds.getByCity(city), growth = game.cityGrowth.getByCity(city), made = Math.floor((worthOf(citizens * withPeople.productionPerPopulation, cityBuild, game) *
        100) /
        Math.max(1, hurryPercent(cityBuild, game)));
    cityBuild.add(new Yields_1.Production(Math.max(made, cityBuild.remaining()), 'HurryWithCitizens'));
    (0, exports.noteProgress)(cityBuild, game);
    game.extension(CityStrain_1.cityStrains).forCity(city).hurry((0, exports.hurryAngerTurns)(city, game));
    for (let spent = 0; spent < citizens; spent++) {
        growth.shrink(cityBuild);
    }
    (0, settle_1.settle)(city, game);
    game.engine.emit('city:hurried', city, citizens);
    return true;
};
exports.hurryWithCitizens = hurryWithCitizens;
//# sourceMappingURL=hurry.js.map