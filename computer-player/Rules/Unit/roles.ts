import * as Roles from '@civ-clone/base-unit-role/Roles';
import UnitRoles, { unitRole } from '@civ-clone/base-unit-role/Rules/UnitRoles';
import { unitTable } from '../../../unit/unitTable';

/** What the table's computer players have each kind of unit for, as the shared ones know it. */
const roles: { [purpose: string]: (typeof Roles.roles)[number] } = {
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

export const getRules = (): UnitRoles[] =>
  unitTable.flatMap(({ entry, unit }) => {
    const role = roles[entry.defaultUnitAI];

    return role === undefined
      ? []
      : [unitRole('civ4-computer-player:unit/role', unit, role)];
  });

export default getRules;
