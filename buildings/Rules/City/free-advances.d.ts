import Captured from '@civ-clone/core-city/Rules/Captured';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** What there is at once of a building that stands: advances for nothing, and work for those it brings. */
export declare const getRules: (
  game: Game
) => (Captured | Created | Destroyed)[];
export default getRules;
