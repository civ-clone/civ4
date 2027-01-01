import { Game } from '@civ-clone/core-game';
import PillagedBy from '@civ-clone/base-unit-action-pillage/Rules/PillagedBy';
/** There's gold in pillaging what isn't one's own and more of it in a Town than a Farm. */
export declare const getRules: (
  game: Pick<Game, 'engine' | 'playerTreasuries' | 'rng'>
) => PillagedBy[];
export default getRules;
