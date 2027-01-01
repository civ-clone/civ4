import CanStow from '@civ-clone/core-unit-transport/Rules/CanStow';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../../tables/units';
/** Whether a ship of that kind takes `unit`: some take only people, missiles or fighters. */
export declare const takes: (
  { cargo, domainCargo, specialCargo }: UnitEntry,
  unit: Unit
) => boolean;
/** What each ship carries, by the table. */
export declare const getRules: () => CanStow[];
export default getRules;
