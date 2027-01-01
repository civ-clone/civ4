"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.totalsOf = void 0;
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** What `cities` make of each of `YieldTypes` between them: the hundredths are added up, and only what's left at the end is lost. */
const totalsOf = (cities, ...YieldTypes) => cities
    .map((city) => (0, reduceYields_1.reduceYields)(city.yields(), ...YieldTypes))
    .reduce((totals, made) => totals.map((total, index) => total + Math.round(made[index] * 100)), YieldTypes.map(() => 0))
    .map((hundredths) => Math.floor(hundredths / 100));
exports.totalsOf = totalsOf;
exports.default = exports.totalsOf;
//# sourceMappingURL=totals.js.map