"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sharesOf = exports.percentOf = exports.tradeModifiers = exports.commerceModifiers = exports.productionModifiers = void 0;
const Fortune_1 = require("../../events/Fortune");
const traits_1 = require("../../civilizations/lib/traits");
const power_1 = require("./power");
const resources_1 = require("../../network/lib/resources");
const religions_1 = require("../../religion/lib/religions");
const civics_1 = require("../../civics/lib/civics");
const projectTable_1 = require("../../projects/projectTable");
const unitTable_1 = require("../../unit/unitTable");
const buildingTable_1 = require("../../buildings/buildingTable");
const buildings_1 = require("../../buildings/lib/buildings");
const isCapital = (city, { cityImprovements }) => (0, buildings_1.buildingsIn)(city, { cityImprovements }).some(({ entry }) => entry.capital);
/** What adds to `city`'s production, of `item` if it's building one. */
const productionModifiers = (city, item, game) => {
    var _a, _b, _c;
    const resources = (0, resources_1.resourcesOf)(city, game), building = item === null ? null : (0, buildingTable_1.knownBuilding)(item), project = item === null ? null : (0, projectTable_1.knownProject)(item), isForSpace = project !== null && (0, projectTable_1.isPart)(project), unit = item === null ? null : (0, unitTable_1.unitEntry)(item), power = (0, power_1.hasPower)(city, game);
    return [
        // What its leader has a way with.
        ...(0, traits_1.byTrait)(city.player(), (_a = unit === null || unit === void 0 ? void 0 : unit.productionTraits) !== null && _a !== void 0 ? _a : building === null || building === void 0 ? void 0 : building.entry.productionTraits),
        ...((building === null || building === void 0 ? void 0 : building.kind.maxGlobalInstances) !== undefined
            ? (0, traits_1.fromTraits)(city.player(), (trait) => trait.maxGlobalBuildingProductionModifier)
            : (building === null || building === void 0 ? void 0 : building.kind.maxPlayerInstances) !== undefined
                ? (0, traits_1.fromTraits)(city.player(), (trait) => trait.maxPlayerBuildingProductionModifier)
                : []),
        // How they're governed, in the capital above all.
        ...(0, civics_1.fromCivics)(city.player(), ({ capitalYieldModifiers, militaryProductionModifier, yieldModifiers }) => {
            var _a, _b;
            return ((_a = yieldModifiers === null || yieldModifiers === void 0 ? void 0 : yieldModifiers.production) !== null && _a !== void 0 ? _a : 0) +
                (isCapital(city, game) ? (_b = capitalYieldModifiers === null || capitalYieldModifiers === void 0 ? void 0 : capitalYieldModifiers.production) !== null && _b !== void 0 ? _b : 0 : 0) +
                ((unit === null || unit === void 0 ? void 0 : unit.militaryProduction) ? militaryProductionModifier !== null && militaryProductionModifier !== void 0 ? militaryProductionModifier : 0 : 0);
        }, game),
        ...(building !== null && (0, religions_1.hasStateReligion)(city, game)
            ? (0, civics_1.fromCivics)(city.player(), ({ stateReligionBuildingProductionModifier }) => stateReligionBuildingProductionModifier, game)
            : []),
        // What it's made of comes ready to hand.
        ...Object.entries((_c = (_b = (building !== null && building !== void 0 ? building : project)) === null || _b === void 0 ? void 0 : _b.entry.bonusProductionModifiers) !== null && _c !== void 0 ? _c : {}).filter(([key]) => resources.has(key)),
        // What's for space wherever it's made.
        [
            'event',
            isForSpace
                ? (0, Fortune_1.fortuneOf)(city, Fortune_1.SPACE, game) + (0, Fortune_1.fortuneOf)(city.player(), Fortune_1.SPACE, game)
                : 0,
        ],
        ...(isForSpace
            ? (0, buildings_1.workingFor)(city.player(), game).map(({ building, entry }) => {
                var _a;
                return [
                    building.name,
                    (_a = entry.globalSpaceProductionModifier) !== null && _a !== void 0 ? _a : 0,
                ];
            })
            : []),
        ...(0, buildings_1.workingIn)(city, game).map(({ building, entry }) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j;
            return [
                building.name,
                ((_b = (_a = entry.yieldModifiers) === null || _a === void 0 ? void 0 : _a.production) !== null && _b !== void 0 ? _b : 0) +
                    ((_c = entry.bonusYieldModifiers) !== null && _c !== void 0 ? _c : [])
                        .filter(({ bonusType }) => resources.has(bonusType))
                        .reduce((total, { yieldModifiers }) => total + yieldModifiers.production, 0) +
                    (power ? (_e = (_d = entry.powerYieldModifiers) === null || _d === void 0 ? void 0 : _d.production) !== null && _e !== void 0 ? _e : 0 : 0) +
                    (isForSpace ? (_f = entry.spaceProductionModifier) !== null && _f !== void 0 ? _f : 0 : 0) +
                    (unit === null
                        ? 0
                        : (_h = (_g = entry.domainProductionModifiers) === null || _g === void 0 ? void 0 : _g[unit.domain]) !== null && _h !== void 0 ? _h : 0) +
                    ((unit === null || unit === void 0 ? void 0 : unit.militaryProduction)
                        ? (_j = entry.militaryProductionModifier) !== null && _j !== void 0 ? _j : 0
                        : 0),
            ];
        }),
    ].filter(([, percent]) => percent !== 0);
};
exports.productionModifiers = productionModifiers;
/** The same of what its commerce goes to, as the tables name it. */
const commerceModifiers = (city, kind, game) => [
    ...(0, buildings_1.workingIn)(city, game)
        .map(({ building, entry }) => {
        var _a, _b;
        return [
            building.name,
            (_b = (_a = entry.commerceModifiers) === null || _a === void 0 ? void 0 : _a[kind]) !== null && _b !== void 0 ? _b : 0,
        ];
    })
        .filter(([, percent]) => percent !== 0),
    ...(kind === 'gold'
        ? []
        : (0, civics_1.fromCivics)(city.player(), ({ commerceModifiers }) => commerceModifiers === null || commerceModifiers === void 0 ? void 0 : commerceModifiers[kind], game)),
];
exports.commerceModifiers = commerceModifiers;
/** What adds to all `city`'s commerce, before it's shared out. */
const tradeModifiers = (city, game) => isCapital(city, game)
    ? (0, civics_1.fromCivics)(city.player(), ({ capitalYieldModifiers }) => capitalYieldModifiers === null || capitalYieldModifiers === void 0 ? void 0 : capitalYieldModifiers.commerce, game)
    : [];
exports.tradeModifiers = tradeModifiers;
/** All of `modifiers` together, as what 100 becomes. */
const percentOf = (modifiers) => Math.max(0, modifiers.reduce((total, [, percent]) => total + percent, 100));
exports.percentOf = percentOf;
/**
 * What each of `modifiers` adds to `base`. They're added up before it's multiplied, so what they come to is rounded down
 *  once, and each is given what it takes the total to beyond those before it.
 */
const sharesOf = (base, modifiers) => modifiers.map(([source], index) => {
    const upTo = (count) => Math.floor((base * (0, exports.percentOf)(modifiers.slice(0, count))) / 100);
    return [source, upTo(index + 1) - upTo(index)];
});
exports.sharesOf = sharesOf;
//# sourceMappingURL=modifiers.js.map