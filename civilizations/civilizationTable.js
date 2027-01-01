"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addCivilizations = exports.civilizationOf = exports.civilizationTable = void 0;
const Civilizations = require("./Civilizations");
const civilizations_1 = require("../tables/civilizations");
const Barbarian_1 = require("@civ-clone/base-civilization-barbarian/Barbarian");
const leaderTable_1 = require("./leaderTable");
// The class of each civilization, where it isn't named as the table's is less its "Empire".
const named = {
    America: 'American',
    IncanEmpire: 'Inca',
    MalineseEmpire: 'Malian',
    MayaEmpire: 'Mayan',
    MongolianEmpire: 'Mongol',
    NativeAmericanEmpire: 'Sioux',
}, 
// Nobody's: what's left of a civilization that's split from another.
unplayed = ['BarbarianState', 'MinorNation'];
/** Every civilization somebody can play, in the table's order. */
exports.civilizationTable = civilizations_1.civilizations
    .filter(({ key }) => !unplayed.includes(key))
    .map((entry) => {
    var _a;
    return ({
        civilization: Civilizations[(_a = named[entry.key]) !== null && _a !== void 0 ? _a : entry.key.replace(/Empire$/, '')],
        entry,
        leaders: leaderTable_1.leaderTable.filter((known) => entry.leaders[known.entry.key] !== undefined),
    });
});
const byClass = new Map([
    ...exports.civilizationTable.map(({ civilization, entry }) => [
        civilization,
        entry,
    ]),
    [Barbarian_1.default, civilizations_1.civilizations.find(({ key }) => key === 'BarbarianState')],
]);
/** What the rules know of `player`'s civilization, or nothing for one they haven't been told of. */
const civilizationOf = (player) => { var _a, _b; return (_b = byClass.get((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) !== null && _b !== void 0 ? _b : null; };
exports.civilizationOf = civilizationOf;
/** Tells the rules of civilizations from elsewhere: what each knows from the start, and the units and buildings it has of its own. */
const addCivilizations = (known) => known.forEach(([civilization, traits]) => {
    byClass.set(civilization, traits);
});
exports.addCivilizations = addCivilizations;
exports.default = exports.civilizationTable;
//# sourceMappingURL=civilizationTable.js.map