"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.SPARE = void 0;
const Fortune_1 = require("../../../events/Fortune");
const specialists_1 = require("../../lib/specialists");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Yields_1 = require("../../Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const CityWorks_1 = require("../../CityWorks");
const specialistTable_1 = require("../../specialistTable");
const buildings_1 = require("../../../buildings/lib/buildings");
const yieldTypes_1 = require("../../lib/yieldTypes");
/** What the yield of production in hand is called among a city's. */
exports.SPARE = 'spare';
/** What a city makes before anything multiplies it. */
const getRules = (game) => [
    new Yield_1.default('civ4-city:city/yield/worked-tiles', new Priority_1.default(0), // X High
    new Effect_1.default((city) => {
        const rules = city.tileYieldRules();
        return city
            .tilesWorked()
            .entries()
            .flatMap((tile) => city.tileYields(tile, rules).map((tileYield) => new tileYield.constructor(tileYield.value(), `${tile.id()}: ${tileYield
            .values()
            .map(([, provider]) => provider)
            .join('-')}`)));
    })),
    new Yield_1.default('civ4-city:city/yield/specialists', new Effect_1.default((city) => specialistTable_1.specialistTable.flatMap((known) => {
        const own = (0, specialists_1.citizensAs)(city, known, game), count = own + (0, specialists_1.freeIn)(city, known, game), made = (0, specialists_1.makes)(city, known, game), besides = own === 0 ? {} : (0, specialists_1.makesBesides)(city, game);
        return count === 0
            ? []
            : (0, yieldTypes_1.yieldsOf)(Object.fromEntries([...new Set([made, besides].flatMap(Object.keys))].map((kind) => {
                var _a, _b;
                return [
                    kind,
                    ((_a = made[kind]) !== null && _a !== void 0 ? _a : 0) * count +
                        ((_b = besides[kind]) !== null && _b !== void 0 ? _b : 0) * own,
                ];
            })), known.specialist.name);
    }))),
    // Not the culture, which goes by who built each.
    new Yield_1.default('civ4-city:city/yield/buildings', new Effect_1.default((city) => (0, buildings_1.workingIn)(city, game).flatMap(({ building, entry, kind }) => [
        ...(0, yieldTypes_1.yieldsOf)({ ...entry.yieldChanges, ...entry.commerceChanges }, building.name),
        // And what has come of one since, which is its city's for good.
        ...(0, Fortune_1.buildingFortunes)(city, kind.key, game)
            .filter(([name]) => name in yieldTypes_1.yieldTypes)
            .flatMap(([name, amount]) => (0, yieldTypes_1.yieldsOf)({ [name]: amount }, building.name)),
    ]))),
    new Yield_1.default('civ4-city:city/yield/spare-production', new Effect_1.default((city) => {
        var _a, _b;
        const spare = (_b = (_a = game.extension(CityWorks_1.cityWorks).getByCity(city)) === null || _a === void 0 ? void 0 : _a.spare()) !== null && _b !== void 0 ? _b : 0;
        return spare > 0 ? [new Yields_1.Production(spare, exports.SPARE)] : [];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map