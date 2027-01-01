import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Destroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** Who built what makes culture, and when, is kept for as long as it stands. */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'year'>
) => (Created | Destroyed)[];
export default getRules;
