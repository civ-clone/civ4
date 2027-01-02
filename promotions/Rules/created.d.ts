import Created from '@civ-clone/core-unit/Rules/Created';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** What `unit` has for nothing: a Woodsman's ways for a Gallic warrior, what its player's leader teaches its kind, and what has come to be known of how. */
export declare const freePromotionsOf: (
  unit: Unit,
  game: Pick<Game, 'extension'>
) => string[];
/** What units have from the start. */
export declare const getRules: (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
) => Created[];
export default getRules;
