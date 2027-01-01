"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitEntry = exports.knownUnit = exports.unitTable = void 0;
const classes = require("./Units");
const units_1 = require("../tables/units");
// The classes that are called something else here, as games that had them first do.
const named = {
    GallicWarrior: 'GallicSwordsman',
    GuidedMissile: 'CruiseMissile',
    ICBM: 'Nuclear',
    Immortal: 'Immortals',
    Jaguar: 'JaguarWarrior',
    MobileSAM: 'MobileSam',
    Settler: 'Settlers',
    Swordsman: 'Swordman',
    TacticalNuke: 'TacticalNuclear',
    Worker: 'Workers',
}, classOf = (key) => { var _a; return classes[(_a = named[key]) !== null && _a !== void 0 ? _a : key]; };
/** Every unit there is a class for, in the order the game lists them. Missionaries, executives and Great People have none yet. */
exports.unitTable = units_1.units
    .filter(({ key }) => classOf(key) !== undefined)
    .map((entry) => ({ unit: classOf(entry.key), entry }));
const known = new Map(exports.unitTable.map((entry) => [entry.unit, entry]));
/** `unit` and what the table says of it, or nothing of one that's another game's, or an add-on's. */
const knownUnit = (unit) => { var _a; return (_a = known.get(typeof unit === 'function' ? unit : unit.constructor)) !== null && _a !== void 0 ? _a : null; };
exports.knownUnit = knownUnit;
/** What the table says of `unit`, or nothing of one it doesn't have. */
const unitEntry = (unit) => { var _a, _b; return (_b = (_a = (0, exports.knownUnit)(unit)) === null || _a === void 0 ? void 0 : _a.entry) !== null && _b !== void 0 ? _b : null; };
exports.unitEntry = unitEntry;
//# sourceMappingURL=unitTable.js.map