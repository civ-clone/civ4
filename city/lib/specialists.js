"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makes = exports.makesBesides = exports.freeIn = exports.roomFor = exports.citizensAs = void 0;
const buildings_1 = require("../../buildings/lib/buildings");
const civics_1 = require("../../civics/lib/civics");
/** How many of a kind of specialist `city` has of its own citizens. */
const citizensAs = (city, { specialist }, { specialists }) => specialists.getByCity(city).filter((each) => each.constructor === specialist)
    .length;
exports.citizensAs = citizensAs;
/** How many there's work for, by its buildings: any number of Citizens, and of whoever a civic has room for. */
const roomFor = (city, { entry: { key } }, game) => key === 'Citizen' ||
    (0, civics_1.hasCivic)(city.player(), ({ specialistValids }) => (specialistValids === null || specialistValids === void 0 ? void 0 : specialistValids[key]) !== undefined, game)
    ? Infinity
    : (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a, _b; return total + ((_b = (_a = entry.specialistCounts) === null || _a === void 0 ? void 0 : _a[key]) !== null && _b !== void 0 ? _b : 0); }, 0);
exports.roomFor = roomFor;
/** How many its buildings give it, who are nobody of its own. */
const freeIn = (city, { entry: { key } }, game) => (0, buildings_1.workingIn)(city, game).reduce((total, { entry }) => { var _a, _b; return total + ((_b = (_a = entry.freeSpecialistCounts) === null || _a === void 0 ? void 0 : _a[key]) !== null && _b !== void 0 ? _b : 0); }, 0);
exports.freeIn = freeIn;
/** What each of `city`'s own people makes besides, whatever kind of specialist they are: by its player's wonders and civics. */
const makesBesides = (city, game) => {
    const made = {};
    [
        ...(0, buildings_1.workingFor)(city.player(), game).map(({ entry }) => entry),
        ...(0, civics_1.civicsOf)(city.player(), game),
    ].forEach(({ specialistExtraCommerces }) => Object.entries(specialistExtraCommerces !== null && specialistExtraCommerces !== void 0 ? specialistExtraCommerces : {}).forEach(([kind, amount]) => {
        var _a;
        made[kind] = ((_a = made[kind]) !== null && _a !== void 0 ? _a : 0) + amount;
    }));
    return made;
};
exports.makesBesides = makesBesides;
/** What each of a kind makes for `city`, with what its player's wonders add for that kind, as the tables name it. */
const makes = (city, { entry: { commerces, key, yields } }, game) => {
    const made = { ...yields, ...commerces }, add = (more) => Object.entries(more !== null && more !== void 0 ? more : {}).forEach(([kind, amount]) => {
        var _a;
        made[kind] = ((_a = made[kind]) !== null && _a !== void 0 ? _a : 0) + amount;
    });
    (0, buildings_1.workingFor)(city.player(), game).forEach(({ entry }) => {
        var _a;
        (_a = entry.specialistYieldChanges) === null || _a === void 0 ? void 0 : _a.filter(({ specialistType }) => specialistType === key).forEach(({ yieldChanges }) => add(yieldChanges));
    });
    return made;
};
exports.makes = makes;
//# sourceMappingURL=specialists.js.map