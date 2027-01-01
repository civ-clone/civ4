import Captured from '@civ-clone/core-city/Rules/Captured';
import Created from '@civ-clone/core-city/Rules/Created';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
/**
 * A city carries water to the farms about it, so they're worked out again when one is founded or is no more. And when it
 *  changes hands, as a farm carries water only for somebody who knows how.
 */
export declare const getRules: (
  game: Game
) => (Captured | Created | Destroyed | Transferred)[];
export default getRules;
