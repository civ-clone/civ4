"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isBarbarianUnit = exports.isAnimal = void 0;
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const unitTable_1 = require("../unitTable");
/** Whether it's a beast of the wild, which are the barbarians' but fight and teach otherwise. */
const isAnimal = (unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.animal) === true; };
exports.isAnimal = isAnimal;
const isBarbarianUnit = (unit) => (0, isBarbarian_1.default)(unit.player());
exports.isBarbarianUnit = isBarbarianUnit;
//# sourceMappingURL=barbarians.js.map