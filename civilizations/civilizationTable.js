"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civilizationOf = void 0;
const civilizations_1 = require("../tables/civilizations");
// The class of each civilization, by its name, where it isn't the table's own less its "Empire".
const named = {
    America: 'American',
    BarbarianState: 'Barbarian',
    IncanEmpire: 'Inca',
    MalineseEmpire: 'Malian',
    MayaEmpire: 'Mayan',
    MongolianEmpire: 'Mongol',
}, byClass = new Map(civilizations_1.civilizations.map((entry) => {
    var _a;
    return [
        (_a = named[entry.key]) !== null && _a !== void 0 ? _a : entry.key.replace(/Empire$/, ''),
        entry,
    ];
}));
/** What the table has of `player`'s civilization, or nothing for one of another game's. */
const civilizationOf = (player) => { var _a, _b, _c; return (_c = byClass.get((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor.name) !== null && _b !== void 0 ? _b : '')) !== null && _c !== void 0 ? _c : null; };
exports.civilizationOf = civilizationOf;
exports.default = exports.civilizationOf;
//# sourceMappingURL=civilizationTable.js.map