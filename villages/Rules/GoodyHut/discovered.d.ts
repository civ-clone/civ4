import Discovered from '@civ-clone/core-goody-hut/Rules/Discovered';
import { Game } from '@civ-clone/core-game';
/** What comes of a village is drawn from what its finder's own level has in them, as often as each is there. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'difficulty' | 'engine' | 'goodyHuts' | 'rng'>
) => Discovered[];
export default getRules;
