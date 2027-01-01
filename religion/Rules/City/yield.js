"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../../buildings/lib/buildings");
const religions_1 = require("../../lib/religions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const buildingTable_1 = require("../../../buildings/buildingTable");
const religionTable_1 = require("../../religionTable");
const age_1 = require("../../../culture/lib/age");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
/** What religion brings a city of culture, gold and the rest. */
const getRules = (game) => [
    // Of the state's own, or of any where the state has none.
    new Yield_1.Yield('civ4-religion:city/yield/religions', new Effect_1.default((city) => {
        const state = (0, religions_1.stateReligionOf)(city.player(), game);
        return (0, religions_1.religionsIn)(city, game)
            .filter((known) => state === null || state === known)
            .flatMap((known) => [
            ...(0, yieldTypes_1.yieldsOf)(known.entry.stateReligionCommerces, known.entry.key),
            ...((0, religions_1.isHolyCity)(city, known, game)
                ? (0, yieldTypes_1.yieldsOf)(known.entry.holyCityCommerces, known.entry.key)
                : []),
        ]);
    })),
    // A shrine has something of everywhere in the world that its religion is.
    new Yield_1.Yield('civ4-religion:city/yield/shrines', new Effect_1.default((city) => (0, buildings_1.workingIn)(city, game).flatMap(({ building, entry }) => {
        if (entry.globalReligionCommerce === undefined) {
            return [];
        }
        const known = (0, religionTable_1.religionCalled)(entry.globalReligionCommerce), cities = (0, religions_1.citiesWith)(known, game);
        return (0, yieldTypes_1.yieldsOf)(Object.fromEntries(Object.entries(known.entry.globalReligionCommerces).map(([kind, amount]) => [kind, amount * cities])), building.name);
    }))),
    // Some wonders add to each building of the state's religion.
    new Yield_1.Yield('civ4-religion:city/yield/state-buildings', new Effect_1.default((city) => {
        const state = (0, religions_1.stateReligionOf)(city.player(), game), known = new Set((0, buildings_1.workingIn)(city, game)), buildings = state === null
            ? []
            : game.cityImprovements.getByCity(city).filter((building) => {
                const own = (0, buildingTable_1.knownBuilding)(building);
                return (own !== null &&
                    known.has(own) &&
                    own.entry.religionType === state.entry.key);
            }), count = buildings.length, 
        // Culture is as much again from those that are old.
        timesOfCulture = buildings.reduce((total, building) => total + (0, age_1.timesOver)(building, city, game), 0);
        return count === 0
            ? []
            : (0, buildings_1.workingFor)(city.player(), game).flatMap(({ building, entry }) => {
                var _a;
                return (0, yieldTypes_1.yieldsOf)(Object.fromEntries(Object.entries((_a = entry.stateReligionCommerces) !== null && _a !== void 0 ? _a : {}).map(([kind, amount]) => [
                    kind,
                    amount * (kind === 'culture' ? timesOfCulture : count),
                ])), building.name);
            });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map