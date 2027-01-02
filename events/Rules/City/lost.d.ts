import Captured from '@civ-clone/core-city/Rules/Captured';
import { Destroyed } from '@civ-clone/core-city/Rules/Destroyed';
import { Destroyed as UnitDestroyed } from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
/** Nothing's left of what befell a city that's gone, or is somebody else's now, nor a unit that's no more. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => (Captured | Destroyed | Transferred | UnitDestroyed)[];
export default getRules;
