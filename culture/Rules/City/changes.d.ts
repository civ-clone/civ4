import Captured from '@civ-clone/core-city/Rules/Captured';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
/** What becomes of a city's culture and borders as it's founded, taken, given away or lost. */
export declare const getRules: (
  game: Game
) => (Captured | Created | Destroyed | Transferred)[];
export default getRules;
