"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knownGreatPerson = exports.pointsTable = exports.greatPeopleTable = void 0;
const Yields_1 = require("@civ-clone/core-great-person/Yields");
const specialists_1 = require("../tables/specialists");
const unitTable_1 = require("../unit/unitTable");
/** Every kind, in the order the game lists them. */
exports.greatPeopleTable = unitTable_1.unitTable
    .filter(({ entry }) => entry.greatPeoples !== undefined)
    .map(({ unit, entry }) => ({
    kind: unit,
    entry,
    settled: specialists_1.specialists.find(({ key }) => key === Object.keys(entry.greatPeoples)[0]),
}));
/** What a city gathers towards each kind: none for a General, who comes of fighting. */
exports.pointsTable = [
    Yields_1.GreatProphetPoints,
    Yields_1.GreatArtistPoints,
    Yields_1.GreatScientistPoints,
    Yields_1.GreatMerchantPoints,
    Yields_1.GreatEngineerPoints,
    Yields_1.GreatSpyPoints,
].map((Points) => [
    exports.greatPeopleTable.find(({ kind }) => kind === Points.greatPerson),
    Points,
]);
/** What the tables say of `unit`, if it's a great person. */
const knownGreatPerson = (unit) => { var _a; return (_a = exports.greatPeopleTable.find(({ kind }) => kind === unit.constructor)) !== null && _a !== void 0 ? _a : null; };
exports.knownGreatPerson = knownGreatPerson;
exports.default = exports.greatPeopleTable;
//# sourceMappingURL=greatPeopleTable.js.map