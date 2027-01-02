"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Roles = require("@civ-clone/base-unit-role/Roles");
const UnitRoles_1 = require("@civ-clone/base-unit-role/Rules/UnitRoles");
const unitTable_1 = require("../../../unit/unitTable");
/** What the table's computer players have each kind of unit for, as the shared ones know it. */
const roles = {
    AssaultSea: Roles.TransportRole,
    Attack: Roles.AttackRole,
    AttackCity: Roles.AttackRole,
    AttackSea: Roles.NavalSuperiorityRole,
    CityDefense: Roles.DefendRole,
    Counter: Roles.DefendRole,
    DefenseAir: Roles.AirSuperiorityRole,
    ReserveSea: Roles.NavalSuperiorityRole,
    Settle: Roles.SettleRole,
    Worker: Roles.SettleRole,
};
const getRules = () => unitTable_1.unitTable.flatMap(({ entry, unit }) => {
    const role = roles[entry.defaultUnitAI];
    return role === undefined
        ? []
        : [(0, UnitRoles_1.unitRole)('civ4-computer-player:unit/role', unit, role)];
});
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=roles.js.map