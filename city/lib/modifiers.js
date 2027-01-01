"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sharesOf = exports.percentOf = exports.commerceModifiers = exports.productionModifiers = exports.hasPower = void 0;
const unitTable_1 = require("../../unit/unitTable");
const buildings_1 = require("../../buildings/lib/buildings");
/** Whether `city` has electricity. */
const hasPower = (city, game) => (0, buildings_1.workingIn)(city, game).some(({ entry }) => entry.power);
exports.hasPower = hasPower;
/** What adds to `city`'s production, of `item` if it's building one. */
const productionModifiers = (city, item, game) => {
    const unit = item === null ? null : (0, unitTable_1.unitEntry)(item), power = (0, exports.hasPower)(city, game);
    return (0, buildings_1.workingIn)(city, game)
        .map(({ building, entry }) => {
        var _a, _b, _c, _d, _e, _f, _g;
        return [
            building.name,
            ((_b = (_a = entry.yieldModifiers) === null || _a === void 0 ? void 0 : _a.production) !== null && _b !== void 0 ? _b : 0) +
                (power ? (_d = (_c = entry.powerYieldModifiers) === null || _c === void 0 ? void 0 : _c.production) !== null && _d !== void 0 ? _d : 0 : 0) +
                (unit === null
                    ? 0
                    : (_f = (_e = entry.domainProductionModifiers) === null || _e === void 0 ? void 0 : _e[unit.domain]) !== null && _f !== void 0 ? _f : 0) +
                ((unit === null || unit === void 0 ? void 0 : unit.militaryProduction)
                    ? (_g = entry.militaryProductionModifier) !== null && _g !== void 0 ? _g : 0
                    : 0),
        ];
    })
        .filter(([, percent]) => percent !== 0);
};
exports.productionModifiers = productionModifiers;
/** The same of what its commerce goes to, as the tables name it. */
const commerceModifiers = (city, kind, game) => (0, buildings_1.workingIn)(city, game)
    .map(({ building, entry }) => {
    var _a, _b;
    return [
        building.name,
        (_b = (_a = entry.commerceModifiers) === null || _a === void 0 ? void 0 : _a[kind]) !== null && _b !== void 0 ? _b : 0,
    ];
})
    .filter(([, percent]) => percent !== 0);
exports.commerceModifiers = commerceModifiers;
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