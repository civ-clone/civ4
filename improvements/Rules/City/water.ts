import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { waterChanged } from '../../lib/waterChanged';

/**
 * A city carries water to the farms about it, so they're worked out again when one is founded or is no more. And when it
 *  changes hands, as a farm carries water only for somebody who knows how.
 */
export const getRules = (
  game: Game
): (Captured | Created | Destroyed | Transferred)[] => [
  new Captured(
    'civ4-improvements:city/captured/water',
    new Low(),
    new Effect((city: City): void =>
      waterChanged(game, city.tile(), ...(heldBy(city) ?? []))
    )
  ),
  new Created(
    'civ4-improvements:city/created/water',
    new Low(),
    new Effect((city: City): void => waterChanged(game, city.tile()))
  ),
  new Destroyed(
    'civ4-improvements:city/destroyed/water',
    new Low(),
    new Effect((city: City): void => waterChanged(game, city.tile()))
  ),
  new Transferred(
    'civ4-improvements:city/transferred/water',
    new Low(),
    new Effect((city: City): void =>
      waterChanged(game, city.tile(), ...(heldBy(city) ?? []))
    )
  ),
];

export default getRules;
