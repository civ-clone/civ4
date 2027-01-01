"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SpecialistLimit_1 = require("@civ-clone/base-city-lifecycle/Rules/SpecialistLimit");
const specialists_1 = require("../../lib/specialists");
const specialistTable_1 = require("../../specialistTable");
/** A city has as many of each kind of specialist as its buildings have work for, and any number of Citizens. */
const getRules = (game) => specialistTable_1.specialistTable
    .filter(({ entry }) => entry.key !== 'Citizen')
    .map((known) => new SpecialistLimit_1.default(`civ4-city:city/specialist-limit/${known.specialist.name}`, new Criterion_1.default((city, SpecialistType) => SpecialistType === known.specialist), new Effect_1.default((city) => (0, specialists_1.roomFor)(city, known, game))));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=specialist-limit.js.map