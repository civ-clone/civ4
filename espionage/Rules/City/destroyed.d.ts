import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import { Game } from '@civ-clone/core-game';
/** What was done to a city that's gone, or somebody else's now, is over. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => (Captured | Destroyed | Transferred)[];
export default getRules;
