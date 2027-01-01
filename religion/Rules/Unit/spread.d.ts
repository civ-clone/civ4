import { Action } from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Spread from '@civ-clone/core-religion/Rules/Spread';
import Unit from '@civ-clone/core-unit/Unit';
/** How likely a Missionary of `chance` is to have a religion take hold in `city`, in a hundred: less among strangers, and the more others are there. */
export declare const missionChance: (
  unit: Unit,
  city: City,
  chance: number,
  game: Pick<Game, 'extension'>
) => number;
export declare const getRules: (game: Game) => (Action | Spread)[];
export default getRules;
