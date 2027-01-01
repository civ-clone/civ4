"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.specialistTable = void 0;
const classes = require("./Specialists");
const specialists_1 = require("../tables/specialists");
const classOf = (key) => classes[key === 'Spy' ? 'SpySpecialist' : key];
/** Everything a citizen can be made, in the order the game lists them. Those who settle, and never were citizens, aren't among them yet. */
exports.specialistTable = specialists_1.specialists
    .filter(({ key }) => classOf(key) !== undefined)
    .map((entry) => ({ specialist: classOf(entry.key), entry }));
exports.default = exports.specialistTable;
//# sourceMappingURL=specialistTable.js.map