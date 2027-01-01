"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitEntry = exports.unitTable = void 0;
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
const entries = new Map(exports.unitTable.map(({ unit, entry }) => [unit, entry]));
/** What the table says of `unit`, or nothing of one that's another game's, or an add-on's. */
const unitEntry = (unit) => { var _a; return (_a = entries.get(typeof unit === 'function' ? unit : unit.constructor)) !== null && _a !== void 0 ? _a : null; };
exports.unitEntry = unitEntry;
//# sourceMappingURL=unitTable.js.map