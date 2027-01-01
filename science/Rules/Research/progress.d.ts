import Complete from '@civ-clone/core-science/Rules/Complete';
import { Game } from '@civ-clone/core-game';
import Started from '@civ-clone/core-science/Rules/Started';
/** What's found out of an advance stays with it, whatever its player turns to. */
export declare const getRules: (
  game: Pick<Game, 'extension'>
) => (Complete | Started)[];
export default getRules;
