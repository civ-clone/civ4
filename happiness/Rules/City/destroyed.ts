import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { LEADER_CELEBRATION } from '../../lib/celebration';
import { forgetCityStatuses } from '@civ-clone/base-city-happiness-status/lib/cityStatus';

/** A city that's gone has nothing left to celebrate, and nor does one that's taken. */
export const getRules = ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>): (Captured | Destroyed)[] => [
  new Destroyed(
    'civ4-happiness:city/destroyed/celebration',
    new Effect((city: City): void =>
      forgetCityStatuses(city, [LEADER_CELEBRATION], pendingEffects)
    )
  ),
  new Captured(
    'civ4-happiness:city/captured/celebration',
    new Effect((city: City): void =>
      forgetCityStatuses(city, [LEADER_CELEBRATION], pendingEffects)
    )
  ),
];

export default getRules;
