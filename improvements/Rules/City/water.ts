import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { waterChanged } from '../../lib/waterChanged';

/** A city carries water to the farms about it, so they're worked out again when one is founded or is no more. */
export const getRules = (game: Game): (Created | Destroyed)[] => [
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
];

export default getRules;
