"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.missionsFor = exports.missionCalled = exports.missions = void 0;
const espionage_1 = require("../../tables/espionage");
const cost_1 = require("./cost");
const civics_1 = require("../../civics/lib/civics");
const religions_1 = require("../../religion/lib/religions");
const advanceTable_1 = require("../../science/advanceTable");
const Yields_1 = require("../../city/Yields");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const buildings_1 = require("../../buildings/lib/buildings");
const CityTemper_1 = require("../../culture/CityTemper");
const CultureInCity_1 = require("../../culture/CultureInCity");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const Dossier_1 = require("../Dossier");
const revolution_1 = require("../../civics/lib/revolution");
const convert_1 = require("../../religion/lib/convert");
const points_1 = require("./points");
const improvementTable_1 = require("../../improvements/improvementTable");
const redraw_1 = require("../../culture/lib/redraw");
const religionTable_1 = require("../../religion/religionTable");
const convert_2 = require("../../religion/lib/convert");
const cost_2 = require("../../science/lib/cost");
const CitySabotage_1 = require("../CitySabotage");
const sendHome_1 = require("../../culture/lib/sendHome");
const settle_1 = require("../../happiness/lib/settle");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** What there is of `percent` more than `amount`: what it costs to undo what somebody has made. */
const timesOver = (amount, percent) => Math.floor((amount * (100 + percent)) / 100), entryOf = (key) => espionage_1.espionage.find((entry) => entry.key === key), populationOf = (player, game) => game.cities
    .getByPlayer(player)
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);
/** What there is on `tile` to destroy: what's been built there, before its roads. */
const builtOn = (tile, game) => {
    var _a, _b;
    const there = game.tileImprovements.getByTile(tile);
    return ((_b = (_a = there.find((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null)) !== null && _a !== void 0 ? _a : there.find((improvement) => (0, improvementTable_1.knownRoute)(improvement) !== null)) !== null && _b !== void 0 ? _b : null);
};
/** The gold `city` has of its player's: as much as it has of their people. */
const goldIn = ({ city, game, on }, percent) => Math.floor((Math.floor((Math.max(0, game.playerTreasuries.getByPlayerAndType(on, Yields_1.Gold).value()) *
    percent) /
    100) *
    game.cityGrowth.getByCity(city).size()) /
    Math.max(1, populationOf(on, game)));
/** How much culture a mission adds of its player's in `city`. */
const cultureFor = ({ city, game }, percent) => Math.max(1, Math.floor(([
    city.player(),
    ...game
        .extension(CultureInCity_1.cultureInCities)
        .getByCity(city)
        .map((entry) => entry.player())
        .filter((player) => player !== city.player()),
].reduce((total, player) => total + (0, cityCulture_1.cultureOf)(city, game, player), 0) *
    percent) /
    100));
const mission = (key, offers, carryOut) => {
    const entry = entryOf(key);
    return {
        entry,
        offers: (site) => entry.targetsCity && site.city === null ? [] : offers(site, entry),
        carryOut: (site, target) => carryOut(site, target, entry),
    };
};
const once = (isPossible, base = 0) => isPossible ? [[null, base]] : [];
/** What spies can do, but for what their player learns of somebody without any (`lib/known`). */
exports.missions = [
    mission('DestroyImprovement', ({ city, game, tile }, { cost }) => once(city === null && builtOn(tile, game) !== null, cost), ({ game, tile }) => {
        const improvement = builtOn(tile, game);
        game.rules.process((0, improvementTable_1.knownRoute)(improvement) === null ? Pillaged_1.default : Removed_1.default, tile, improvement);
    }),
    mission('DestroyBuilding', ({ city, game }, { cost = 0, destroyBuildingCostFactor }) => (0, buildings_1.buildingsIn)(city, game)
        .filter(({ entry, limit }) => { var _a; return limit === null && ((_a = entry.cost) !== null && _a !== void 0 ? _a : 0) > 0; })
        .map(({ building, entry }) => [
        building.name,
        cost + timesOver(entry.cost, destroyBuildingCostFactor),
    ]), ({ city, game }, target) => {
        var _a;
        (_a = game.cityImprovements
            .getByCity(city)
            .find((building) => (0, DataObject_1.typeNameOf)(building.sourceClass()) === target)) === null || _a === void 0 ? void 0 : _a.destroy();
        (0, settle_1.settle)(city, game);
    }),
    mission('DestroyProduction', ({ city, game }, { cost = 0, destroyProductionCostFactor }) => {
        var _a, _b;
        const made = Math.floor((_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.progress().value()) !== null && _b !== void 0 ? _b : 0);
        // The original lets somebody pay for nothing.
        return once(made > 0, cost + timesOver(made, destroyProductionCostFactor));
    }, ({ city, game }) => game.cityBuilds.getByCity(city).progress().set(0)),
    mission('StealTreasury', (site, { cost, stealTreasuryTypes }) => {
        const gold = goldIn(site, stealTreasuryTypes);
        return once(gold > 0, Math.floor((cost * gold) / 100));
    }, (site, _, { stealTreasuryTypes }) => {
        const gold = goldIn(site, stealTreasuryTypes), purse = (player) => site.game.playerTreasuries.getByPlayerAndType(player, Yields_1.Gold);
        purse(site.on).subtract(gold);
        purse(site.player).add(gold);
    }),
    mission('CityInsertCulture', (site, { cost = 0, cityInsertCultureAmountFactor, cityInsertCultureCostFactor }) => once((0, cityCulture_1.cultureOf)(site.city, site.game, site.player) > 0, cost +
        Math.floor((cityInsertCultureCostFactor *
            cultureFor(site, cityInsertCultureAmountFactor)) /
            100)), (site, _, { cityInsertCultureAmountFactor }) => {
        const { city, game, player } = site, theirs = game.extension(CultureInCity_1.cultureInCities).forPlayer(city, player);
        theirs.setCulture(theirs.culture() + cultureFor(site, cityInsertCultureAmountFactor));
        (0, redraw_1.redraw)(game);
        // Somebody may be on land that isn't theirs to be on now.
        (0, sendHome_1.sendHome)(game);
    }),
    mission('CityPoisonWater', ({ city, game }, { cost }) => {
        var _a, _b;
        return once(((_b = (_a = game.extension(CitySabotage_1.sabotages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.poisoned()) !== null && _b !== void 0 ? _b : 0) === 0, cost);
    }, ({ city, game }, _, { cityPoisonWaterCounter }) => {
        game.extension(CitySabotage_1.sabotages).forCity(city).poison(cityPoisonWaterCounter);
        (0, settle_1.settle)(city, game);
    }),
    mission('CityUnhappiness', ({ city, game }, { cost }) => {
        var _a, _b;
        return once(((_b = (_a = game.extension(CitySabotage_1.sabotages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.stirred()) !== null && _b !== void 0 ? _b : 0) === 0, cost);
    }, ({ city, game }, _, { cityUnhappinessCounter }) => {
        game.extension(CitySabotage_1.sabotages).forCity(city).stir(cityUnhappinessCounter);
        (0, settle_1.settle)(city, game);
    }),
    mission('CityRevolt', ({ city, game }, { cost }) => once((0, cityCulture_1.unrestIn)(city, game) === 0, cost), ({ city, game }, _, { cityRevoltCounter }) => {
        // Theirs passes a turn of it as it begins their next: this is for that one.
        game.extension(CityTemper_1.cityTempers).forCity(city).setUnrest(cityRevoltCounter);
        (0, settle_1.settle)(city, game);
    }),
    mission('BuyTech', ({ game, on, player }, { cost = 0, buyTechCostFactor }) => {
        const research = game.playerResearch.getByPlayer(player), theirs = game.playerResearch.getByPlayer(on);
        return (research
            .available()
            // There's nothing of theirs to take in one that may be learnt over and over.
            .filter((advance) => !advance.repeatable && theirs.completed(advance))
            .map((advance) => [
            advance.name,
            cost +
                timesOver((0, cost_2.researchCost)(advance, research, game), buyTechCostFactor),
        ]));
    }, ({ game, player }, target) => game.playerResearch.getByPlayer(player).addAdvance((0, advanceTable_1.advanceOf)(target))),
    mission('SwitchCivic', ({ game, on, player }, { cost = 0, switchCivicCostFactor }) => {
        // Nobody in Anarchy, or who has just changed theirs, can be made to again.
        const offered = (0, revolution_1.civicsToAdopt)(on, game);
        return (0, civics_1.civicsOf)(player, game)
            .filter((civic) => offered.includes(civic))
            .map(({ key }) => [
            key,
            cost + Math.floor(switchCivicCostFactor / 100),
        ]);
    }, ({ game, on }, target) => (0, revolution_1.forceCivic)(on, target, game)),
    mission('SwitchReligion', ({ game, on, player }, { cost = 0, switchReligionCostFactor }) => {
        const ours = (0, religions_1.stateReligionOf)(player, game);
        return ours !== null &&
            (0, religions_1.stateReligionOf)(on, game) !== ours &&
            (0, convert_2.religionsToAdopt)(on, game).includes((0, religions_1.foundedAs)(ours, game))
            ? [[ours.entry.key, cost + Math.floor(switchReligionCostFactor / 100)]]
            : [];
    }, ({ game, on }, target) => (0, convert_1.forceReligion)(on, (0, religions_1.foundedAs)((0, religionTable_1.religionCalled)(target), game), game)),
    mission('Counterespionage', ({ game, on, player }, { cost }) => once(!(0, points_1.isWatchingFor)(player, on, game), cost), ({ game, on, player }, _, { counterespionageNumTurns }) => game
        .extension(Dossier_1.dossiers)
        .open(player, on)
        .watch(game.turn.value() + counterespionageNumTurns)),
];
const missionCalled = (key) => { var _a; return (_a = exports.missions.find(({ entry }) => entry.key === key)) !== null && _a !== void 0 ? _a : null; };
exports.missionCalled = missionCalled;
/** What `spy` could do where it is against `on`, whose land it's on, with what's been gathered: all there is, or only what can be paid for. */
const missionsFor = (spy, on, game, onlyAffordable = true) => {
    const tile = spy.tile(), player = spy.player(), site = { city: game.cities.getByTile(tile), game, on, player, tile };
    return exports.missions.flatMap(({ entry, offers }) => {
        const bases = offers(site);
        if (bases.length === 0) {
            return [];
        }
        const price = (0, cost_1.priceAt)(entry, player, on, tile, spy, game);
        return bases
            .map(([target, base]) => ({
            cost: price(base),
            mission: entry.key,
            target,
        }))
            .filter(({ cost }) => !onlyAffordable || (0, cost_1.canAfford)(player, on, cost, game));
    });
};
exports.missionsFor = missionsFor;
exports.default = exports.missions;
//# sourceMappingURL=missions.js.map