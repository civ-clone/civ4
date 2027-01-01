import Created from '@civ-clone/core-unit/Rules/Created';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** A unit digs in a little more each turn it does nothing, whether or not it was told to. */
export declare const getRules: (
  game: Pick<Game, 'strategyNotes' | 'turn'>
) => (Created | Destroyed | Moved)[];
export default getRules;
