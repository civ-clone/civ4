"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAvailableSpecialists = void 0;
const Specialists_1 = require("./Specialists");
const specialistTable_1 = require("./specialistTable");
/**
 * Offers Civilization IV's specialists, in the order a player goes through them, starting with the Citizen that anybody
 *  taken off a tile becomes. Kinds already there are left alone, so that a game registered twice has each once.
 */
const registerAvailableSpecialists = (availableSpecialistRegistry) => availableSpecialistRegistry.register(...specialistTable_1.specialistTable
    .map(({ specialist }) => specialist)
    .sort((a, b) => Number(b === Specialists_1.Citizen) - Number(a === Specialists_1.Citizen))
    .filter((SpecialistType) => !availableSpecialistRegistry.includes(SpecialistType)));
exports.registerAvailableSpecialists = registerAvailableSpecialists;
exports.default = exports.registerAvailableSpecialists;
//# sourceMappingURL=registerAvailableSpecialists.js.map