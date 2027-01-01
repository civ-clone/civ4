import { Air, Land } from '../../Types';
import CanStow from '@civ-clone/core-unit-transport/Rules/CanStow';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Unit from '@civ-clone/core-unit/Unit';
import { UnitEntry } from '../../../tables/units';
import { unitEntry } from '../../unitTable';

/** Whether a ship of that kind takes `unit`: some take only people, missiles or fighters. */
export const takes = (
  { cargo, domainCargo, specialCargo }: UnitEntry,
  unit: Unit
): boolean =>
  cargo !== undefined &&
  unit instanceof (domainCargo === 'Air' ? Air : Land) &&
  (specialCargo === undefined || unitEntry(unit)?.special === specialCargo);

/** What each ship carries, by the table. */
export const getRules = (): CanStow[] => [
  new CanStow(
    'civ4-unit:unit/can-stow',
    new Criterion(
      (transport: ITransport): boolean =>
        unitEntry(transport as unknown as Unit)?.cargo !== undefined
    ),
    new Effect((transport: ITransport, unit: Unit): boolean =>
      takes(unitEntry(transport as unknown as Unit)!, unit)
    )
  ),
];

export default getRules;
