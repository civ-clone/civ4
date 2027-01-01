"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knownAdvance = exports.advanceTable = exports.advanceOf = exports.eras = void 0;
const classes = require("./Advances");
const advances_1 = require("../tables/advances");
/** The seven eras, in order. */
exports.eras = [
    'Ancient',
    'Classical',
    'Medieval',
    'Renaissance',
    'Industrial',
    'Modern',
    'Future',
];
/** The class of the advance the tables call `key`. */
const advanceOf = (key) => {
    const advance = classes[
    // The one advance that is another game's too, by another name.
    key === 'FutureTech' ? 'FutureTechnology' : key];
    if (advance === undefined) {
        throw new TypeError(`There is no advance called ${key}.`);
    }
    return advance;
};
exports.advanceOf = advanceOf;
/** Every advance, in the order the game lists them. */
exports.advanceTable = advances_1.advances.map((entry) => {
    var _a, _b;
    return ({
        advance: (0, exports.advanceOf)(entry.key),
        cost: entry.cost,
        era: exports.eras.indexOf(entry.era),
        needs: ((_a = entry.andPrereqs) !== null && _a !== void 0 ? _a : []).map(exports.advanceOf),
        needsAny: ((_b = entry.orPrereqs) !== null && _b !== void 0 ? _b : []).map(exports.advanceOf),
        entry,
    });
});
const byAdvance = new Map(exports.advanceTable.map((known) => [known.advance, known]));
/** What the table has of `advance`, or nothing for one an add-on brings. */
const knownAdvance = (advance) => byAdvance.get(advance);
exports.knownAdvance = knownAdvance;
exports.default = exports.advanceTable;
//# sourceMappingURL=advanceTable.js.map