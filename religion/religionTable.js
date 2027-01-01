"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.religionCalled = exports.knownReligion = exports.religionTable = void 0;
const Religions = require("@civ-clone/base-religion-world/Religions");
const religions_1 = require("../tables/religions");
const advanceTable_1 = require("../science/advanceTable");
/** The world's seven, in the order the game lists them. */
exports.religionTable = religions_1.religions.map((entry) => ({
    advance: (0, advanceTable_1.advanceOf)(entry.techPrereq),
    entry,
    religion: Religions[entry.key],
}));
const byClass = new Map(exports.religionTable.map((known) => [known.religion, known])), byKey = new Map(exports.religionTable.map((known) => [known.entry.key, known]));
/** What the tables have of `religion`, or nothing for one an add-on brings. */
const knownReligion = (religion) => { var _a; return (_a = byClass.get(religion)) !== null && _a !== void 0 ? _a : null; };
exports.knownReligion = knownReligion;
/** The religion the tables call `key`. */
const religionCalled = (key) => {
    const known = byKey.get(key);
    if (known === undefined) {
        throw new TypeError(`There is no religion called ${key}.`);
    }
    return known;
};
exports.religionCalled = religionCalled;
exports.default = exports.religionTable;
//# sourceMappingURL=religionTable.js.map