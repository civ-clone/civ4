"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpySpecialist = exports.Priest = exports.Merchant = exports.Engineer = exports.Citizen = exports.Artist = exports.Scientist = void 0;
const Specialist_1 = require("@civ-clone/core-city/Specialist");
var Specialists_1 = require("@civ-clone/library-city/Specialists");
Object.defineProperty(exports, "Scientist", { enumerable: true, get: function () { return Specialists_1.Scientist; } });
class Artist extends Specialist_1.default {
}
exports.Artist = Artist;
/** What anybody is who works no tile, and for whom no building has better work. */
class Citizen extends Specialist_1.default {
}
exports.Citizen = Citizen;
class Engineer extends Specialist_1.default {
}
exports.Engineer = Engineer;
class Merchant extends Specialist_1.default {
}
exports.Merchant = Merchant;
class Priest extends Specialist_1.default {
}
exports.Priest = Priest;
/** The tables' Spy, which the unit already is. */
class SpySpecialist extends Specialist_1.default {
}
exports.SpySpecialist = SpySpecialist;
//# sourceMappingURL=Specialists.js.map