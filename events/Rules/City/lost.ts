import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import { Destroyed } from '@civ-clone/core-city/Rules/Destroyed';
import { Destroyed as UnitDestroyed } from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import Unit from '@civ-clone/core-unit/Unit';
import { fortunes } from '../../Fortune';

/** Nothing's left of what befell a city that's gone, or is somebody else's now, nor a unit that's no more. */
export const getRules = (
  game: Pick<Game, 'extension'>
): (Captured | Destroyed | Transferred | UnitDestroyed)[] => {
  const forget = (of: City | Unit): void => game.extension(fortunes).forget(of);

  return [
    new Captured('civ4-events:city/captured/forget', new Effect(forget)),
    new Destroyed('civ4-events:city/destroyed/forget', new Effect(forget)),
    new Transferred('civ4-events:city/transferred/forget', new Effect(forget)),
    new UnitDestroyed('civ4-events:unit/destroyed/forget', new Effect(forget)),
  ];
};

export default getRules;
